import type { Metadata } from "next";
import { TrainScreen } from "./train-screen";

export const metadata: Metadata = { title: "Train" };

export default function TrainPage() {
  return <TrainScreen />;
}
