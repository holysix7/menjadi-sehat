// Menulis docs/test-scenario.md dari tes yang baru dijalankan (`pnpm test:e2e:docs`).
import { mkdirSync, writeFileSync } from "node:fs";
import type { FullResult, Reporter, TestCase, TestResult, TestStep } from "@playwright/test/reporter";

const OUTPUT = "docs/test-scenario.md";

interface Scenario {
  id: string;
  title: string;
  type: string;
  steps: Array<string>;
}

/** Judul langkah Given/When/Then, termasuk yang ada di beforeEach. */
const stepTitles = (steps: Array<TestStep>): Array<string> =>
  steps.flatMap((step) => {
    if (step.category === "test.step") return [step.title];
    return step.category === "hook" ? stepTitles(step.steps) : [];
  });

export default class ScenarioReporter implements Reporter {
  private groups = new Map<string, Array<Scenario>>();

  onTestEnd(test: TestCase, result: TestResult) {
    const [id, ...title] = test.title.split(" ");
    const group = test.parent.title;
    const scenarios = this.groups.get(group) ?? [];
    scenarios.push({ id, title: title.join(" "), type: test.tags[0]?.slice(1) ?? "", steps: stepTitles(result.steps) });
    this.groups.set(group, scenarios);
  }

  onEnd({ status }: FullResult) {
    if (status !== "passed") {
      process.stdout.write(`\n${OUTPUT} tidak diperbarui karena ada tes yang gagal.\n`);
      return;
    }
    const groups = [...this.groups].sort(([a], [b]) => a.localeCompare(b));
    const total = groups.reduce((sum, [, scenarios]) => sum + scenarios.length, 0);
    const lines = [
      "# Test scenario",
      "",
      "> Dibuat otomatis dari `tests/e2e` oleh `pnpm test:e2e:docs`. Jangan diedit langsung, ubah tesnya.",
      "",
      `${total} skenario. Jenisnya: positif (alur normal), negatif (harus ditolak atau gagal dengan rapi), dan batas (kasus pinggir).`,
      "",
      "Kecuali disebutkan lain, jam di perangkat adalah Rabu, 16 Desember 2026 pukul 10.00 WIB, dan akunnya baru dengan jadwal awal.",
    ];
    for (const [group, scenarios] of groups) {
      lines.push("", `## ${group}`, "", "| ID | Jenis | Skenario | Langkah |", "| --- | --- | --- | --- |");
      for (const { id, type, title, steps } of scenarios.sort((a, b) => a.id.localeCompare(b.id))) {
        lines.push(`| ${id} | ${type} | ${title} | ${steps.join("<br>")} |`);
      }
    }
    mkdirSync("docs", { recursive: true });
    writeFileSync(OUTPUT, `${lines.join("\n")}\n`);
    process.stdout.write(`\n${OUTPUT} diperbarui: ${total} skenario.\n`);
  }
}
