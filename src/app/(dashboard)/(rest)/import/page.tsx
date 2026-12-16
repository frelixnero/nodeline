import { CsvImport } from "@/features/imports/components/csv-import";

const Page = () => {
  return (
    <div className="h-full p-4 md:px-10 md:py-6">
      <div className="mx-auto flex h-full w-full max-w-5xl flex-col gap-y-8">
        <CsvImport />
      </div>
    </div>
  );
};

export default Page;
