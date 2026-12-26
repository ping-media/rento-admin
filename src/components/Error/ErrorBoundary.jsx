import React from "react";
import InternalError from "../../assets/logo/internalError.png";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError() {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ error, errorInfo });
    console.error("Caught error:", error, errorInfo);
  }

  resetErrorBoundary = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
    // if (this.state.hasError) {
    //   this.setState({ hasError: false });
    // }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen">
          <div className="w-60">
            <img src={InternalError} alt="INTERNAL_ERROR" />
          </div>
          <div className="text-center">
            <h1 className="font-semibold text-xl">
              Oops! Something went wrong.
            </h1>
            <p>Please try refreshing the page.</p>
          </div>

          {/* Error details */}
          <div className="w-full mt-6 p-4 bg-red-50 border border-red-300 rounded-lg">
            <h2 className="font-semibold text-red-700 mb-2">Error Details</h2>

            <pre className="text-xs text-red-800 whitespace-pre-wrap break-words overflow-auto max-h-60">
              {this.state.error?.toString()}
            </pre>

            <h3 className="font-semibold text-red-700 mt-4 mb-2">
              Component Stack
            </h3>

            <pre className="text-xs text-red-800 whitespace-pre-wrap break-words overflow-auto max-h-80">
              {this.state.errorInfo?.componentStack}
            </pre>
          </div>

          <button
            onClick={this.resetErrorBoundary}
            className="mt-4 px-4 py-2 bg-black text-white rounded-lg"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default React.forwardRef((props, ref) => {
  const boundaryRef = React.useRef();

  React.useImperativeHandle(ref, () => ({
    resetErrorBoundary: () => {
      boundaryRef.current?.resetErrorBoundary();
    },
  }));

  return <ErrorBoundary {...props} ref={boundaryRef} />;
});
