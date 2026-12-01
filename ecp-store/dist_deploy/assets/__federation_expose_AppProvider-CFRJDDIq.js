import { importShared } from './__federation_fn_import-B1XC277z.js';
import { j as jsxRuntimeExports } from './jsx-runtime-XI9uIe3W.js';
import store from './__federation_expose_Store-BSdaTQ0v.js';

const {Component} = await importShared('react');

class ErrorBoundary extends Component {
  state = {
    hasError: false
  };
  static getDerivedStateFromError(_) {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: "Sorry.. there was an error" });
    }
    return this.props.children;
  }
}

const React = await importShared('react');
const {useContext} = React;

const {Provider,createDispatchHook,createSelectorHook,createStoreHook} = await importShared('react-redux');
const SharedContext = React.createContext("centralstore");
const useStore = createStoreHook(SharedContext);
const useDispatch = createDispatchHook(SharedContext);
const useSelector = createSelectorHook(SharedContext);
const useSharedContext = () => {
  return useContext(SharedContext);
};
function AppProvider({ children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ErrorBoundary, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Provider, { context: SharedContext, store, children }) });
}

export { AppProvider as default, useDispatch, useSelector, useSharedContext, useStore };
