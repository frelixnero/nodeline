"use client";

import dynamic from "next/dynamic";
import { EditorLoading } from "@/features/editor/components/editor";

export const EditorClient = dynamic(
  () => import("@/features/editor/components/editor").then((mod) => mod.Editor),
  { ssr: false, loading: () => <EditorLoading /> }
);
