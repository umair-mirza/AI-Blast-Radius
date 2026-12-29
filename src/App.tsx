import React, { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { IntakeWizard } from './components/IntakeWizard';
import { ReportDashboard } from './components/ReportDashboard';
import { EvaluatingScreen } from './components/EvaluatingScreen';
import { DEFAULT_INTAKE_ANSWERS } from './data/presets';
import { BlastRadiusReport, IntakeAnswers } from './types';
import { evaluateWithLLM, loadEnvLLMConfig } from './services/llmEvaluator';

export const App: React.FC = () => {
  const [answers, setAnswers] = useState<IntakeAnswers>(DEFAULT_INTAKE_ANSWERS);
  const llmConfig = useMemo(() => loadEnvLLMConfig(), []);
  const [report, setReport] = useState<BlastRadiusReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRunEvaluation = async () => {
    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const aiReport = await evaluateWithLLM(answers, llmConfig);
      setReport(aiReport);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unexpected error communicating with the LLM provider.';
      setErrorMessage(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        llmConfig={llmConfig}
        hasReport={Boolean(report)}
        onResetToWizard={() => setReport(null)}
      />

      <main className="flex-1">
        {!report ? (
          <IntakeWizard
            answers={answers}
            onChange={setAnswers}
            onSubmit={handleRunEvaluation}
            isAnalyzing={isAnalyzing}
            llmConfig={llmConfig}
            errorMessage={errorMessage}
          />
        ) : (
          <ReportDashboard
            answers={answers}
            report={report}
            isAnalyzing={isAnalyzing}
            onReRunWithLLM={handleRunEvaluation}
            onEditIntake={() => setReport(null)}
          />
        )}
      </main>

      <footer className="mt-8 border-t border-slate-200/70 bg-white/70 py-4 text-center text-xs text-slate-500">
        <span>AIBlastRadius</span>
        <span className="mx-2 text-slate-300">•</span>
        <a
          href="https://github.com/umair-mirza/AI-Blast-Radius/blob/main/LICENSE"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-slate-600 transition hover:text-slate-950"
        >
          MIT License
        </a>
        <span className="mx-2 text-slate-300">•</span>
        <a
          href="https://github.com/umair-mirza/AI-Blast-Radius"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-slate-600 transition hover:text-slate-950"
        >
          Open Source on GitHub
        </a>
      </footer>

      <EvaluatingScreen
        isVisible={isAnalyzing}
        sourceSystem={answers.sourceSystem}
        targetSystem={answers.targetSystem}
        provider={llmConfig.provider}
      />
    </div>
  );
};

export default App;
