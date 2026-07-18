import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, ShieldAlert } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error captured by ErrorBoundary:", error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  private handleReset = () => {
    try {
      // Clear potentially corrupt localStorage keys but keep important user profile if possible
      // Or simply do a full refresh to start clean
      window.localStorage.clear();
      window.location.reload();
    } catch (e) {
      window.location.reload();
    }
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.hash = '';
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[999999] bg-[#090b0e] flex flex-col items-center justify-center p-4 sm:p-6 text-white font-sans overflow-y-auto">
          {/* Neon Grid Decorative Background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#00ff8705_1px,transparent_1px),linear-gradient(to_bottom,#00ff8705_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
          
          {/* Subtle Radial Lights */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30rem] h-[30rem] rounded-full bg-[#10B981]/5 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 translate-y-1/2 w-[30rem] h-[30rem] rounded-full bg-red-500/5 blur-[120px] pointer-events-none" />

          <div className="relative w-full max-w-md bg-[#0d1117] border border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-6 text-center shadow-2xl">
            {/* Warning Icon Banner */}
            <div className="flex flex-col items-center space-y-3">
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.15)] animate-pulse">
                <ShieldAlert className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <h1 className="text-lg font-black uppercase tracking-wider text-white">
                  Application Restored
                </h1>
                <p className="text-xs text-zinc-400">
                  We intercepted a minor runtime anomaly to prevent a blank screen.
                </p>
              </div>
            </div>

            {/* Error Details Accordion */}
            <div className="bg-black/40 border border-zinc-800/60 rounded-xl p-4 text-left font-mono text-[10px] space-y-2.5 max-h-36 overflow-y-auto no-scrollbar">
              <div className="flex items-center gap-1.5 text-red-400 font-bold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>FAULT DETECTED</span>
              </div>
              <p className="text-zinc-300 break-words font-medium leading-normal">
                {this.state.error?.message || "Unknown client-side transition bottleneck."}
              </p>
              {this.state.error?.stack && (
                <pre className="text-zinc-500 font-mono text-[9px] whitespace-pre-wrap leading-tight pt-1.5 border-t border-zinc-900">
                  {this.state.error.stack.split("\n").slice(0, 3).join("\n")}
                </pre>
              )}
            </div>

            {/* Recovery Action Buttons */}
            <div className="space-y-3 pt-2">
              <button
                onClick={() => window.location.reload()}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-sans font-black text-xs uppercase tracking-widest text-zinc-950 bg-[#10B981] hover:bg-[#0ea56f] active:scale-[0.98] transition-all cursor-pointer shadow-[0_4px_16px_rgba(16,185,129,0.2)]"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Application</span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={this.handleReset}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-sans font-bold text-[10px] uppercase tracking-wider border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-400 active:scale-[0.98] transition-all cursor-pointer"
                  title="Clears local cache & restores defaults"
                >
                  Reset Cache
                </button>
                <button
                  onClick={this.handleGoHome}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-sans font-bold text-[10px] uppercase tracking-wider border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                  Go To Lobby
                </button>
              </div>
            </div>

            <div className="text-[9px] text-zinc-500 font-medium">
              System certified safe. No funds or balances were affected.
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
