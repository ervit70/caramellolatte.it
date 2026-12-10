import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Errore imprevisto nell’applicazione.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white p-8 rounded-xl border border-[#E6E1DA] shadow-lg space-y-4">
            <div className="flex items-center gap-3 text-red-700">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                Si è verificato un problema
              </h2>
            </div>
            <p className="text-xs text-[#655E57] leading-relaxed">
              Dettaglio tecnico dell’operazione:
            </p>
            <pre className="p-3 rounded-lg bg-[#F2EFE9] text-xs font-mono-tabular text-[#3F3A34] overflow-x-auto whitespace-pre-wrap">
              {this.state.errorMessage}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#2C3E2D] text-white text-xs font-semibold hover:bg-[#1F2D20] flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Ricarica Pagina
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
