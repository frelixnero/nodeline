import {
  Document,
  Page,
  renderToBuffer,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import Handlebars from "handlebars";
import { NonRetriableError } from "inngest";
import { toNonRetriableError } from "@/features/executions/lib/ai-errors";
import type { NodeExecutor } from "@/features/executions/types";
import { generateReceiptChannel } from "@/inngest/channels/generate-receipt";

Handlebars.registerHelper("json", (context) => {
  return new Handlebars.SafeString(JSON.stringify(context, null, 2));
});

type GenerateReceiptData = {
  variableName?: string;
  title?: string;
  recipient?: string;
  amount?: string;
  description?: string;
  reference?: string;
};

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 24 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  label: { fontSize: 12, color: "#666666" },
  value: { fontSize: 12 },
  amount: { fontSize: 20, fontWeight: "bold", marginTop: 16 },
  footer: { marginTop: 40, fontSize: 10, color: "#999999" },
});

export const generateReceiptExecutor: NodeExecutor<
  GenerateReceiptData
> = async ({ data, nodeId, context, step, publish }) => {
  await publish(generateReceiptChannel().status({ nodeId, status: "loading" }));

  if (!data.variableName) {
    await publish(generateReceiptChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Receipt Node: Variable Name is missing");
  }

  const title = data.title
    ? Handlebars.compile(data.title)(context)
    : "Receipt";
  const recipient = data.recipient
    ? Handlebars.compile(data.recipient)(context)
    : "";
  const amount = data.amount ? Handlebars.compile(data.amount)(context) : "";
  const description = data.description
    ? Handlebars.compile(data.description)(context)
    : "";
  const reference = data.reference
    ? Handlebars.compile(data.reference)(context)
    : "";
  const date = new Date().toISOString();

  try {
    const pdfBase64 = await step.run(`generate-receipt-${nodeId}`, async () => {
      const document = (
        <Document>
          <Page size="A4" style={styles.page}>
            <Text style={styles.title}>{title}</Text>
            {recipient ? (
              <View style={styles.row}>
                <Text style={styles.label}>Recipient</Text>
                <Text style={styles.value}>{recipient}</Text>
              </View>
            ) : null}
            {reference ? (
              <View style={styles.row}>
                <Text style={styles.label}>Reference</Text>
                <Text style={styles.value}>{reference}</Text>
              </View>
            ) : null}
            {description ? (
              <View style={styles.row}>
                <Text style={styles.label}>Description</Text>
                <Text style={styles.value}>{description}</Text>
              </View>
            ) : null}
            {amount ? <Text style={styles.amount}>{amount}</Text> : null}
            <Text style={styles.footer}>Generated on {date}</Text>
          </Page>
        </Document>
      );

      const buffer = await renderToBuffer(document);
      return buffer.toString("base64");
    });

    await publish(
      generateReceiptChannel().status({ nodeId, status: "success" }),
    );

    return {
      ...context,
      [data.variableName]: {
        pdfBase64,
        filename: `receipt-${reference || Date.now()}.pdf`,
      },
    };
  } catch (error) {
    await publish(generateReceiptChannel().status({ nodeId, status: "error" }));
    throw toNonRetriableError(error);
  }
};
