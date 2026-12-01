/* eslint-disable react-refresh/only-export-components */
import React, { useContext, type ReactNode } from "react";
import { Provider, createDispatchHook, createSelectorHook, createStoreHook } from "react-redux";
import store, { getGlobalStore } from "./store";
import ErrorBoundary from "../ErrorBoundary";

// Ensure a single global context instance across MFEs and federation boundaries
const SharedContext = (typeof window !== 'undefined' && (window as any).__ECP_SHARED_CONTEXT__)
  ? (window as any).__ECP_SHARED_CONTEXT__
  : ((typeof window !== 'undefined')
      ? ((window as any).__ECP_SHARED_CONTEXT__ = React.createContext<any>('centralstore'))
      : React.createContext<any>('centralstore'));

if (typeof window !== 'undefined' && !(window as any).__ECP_STORE__) {
  (window as any).__ECP_STORE__ = store;
}

const baseStoreHook = createStoreHook(SharedContext);
const baseDispatchHook = createDispatchHook(SharedContext);
const baseSelectorHook = createSelectorHook(SharedContext);

export const useStore = () => {
  try {
    const s = baseStoreHook();
    if (s) return s;
  } catch (_) {}
  return getGlobalStore();
};

export const useDispatch = () => {
  try {
    const dispatch = baseDispatchHook();
    if (dispatch && typeof dispatch === 'function') return dispatch;
  } catch (_) {}
  const activeStore = getGlobalStore();
  if (activeStore && typeof activeStore.dispatch === 'function') {
    return activeStore.dispatch;
  }
  return ((action: any) => action);
};

export const useSelector = <TSelected = unknown>(
  selector: (state: any) => TSelected,
  equalityFn?: (left: TSelected, right: TSelected) => boolean
): TSelected => {
  try {
    return baseSelectorHook(selector, equalityFn);
  } catch (_) {
    const activeStore = getGlobalStore();
    const [state, setState] = React.useState(() => {
      try {
        return selector(activeStore.getState());
      } catch (err) {
        return undefined as unknown as TSelected;
      }
    });

    React.useEffect(() => {
      return activeStore.subscribe(() => {
        try {
          setState(selector(activeStore.getState()));
        } catch (_) {}
      });
    }, [selector]);

    return state;
  }
};

export const useSharedContext = () => {
  return useContext(SharedContext);
};

export { SharedContext };

interface Props {
  children?: ReactNode;
}

function AppProvider({ children }: Props) {
  const activeStore = getGlobalStore();
  return (
    <ErrorBoundary>
      <Provider context={SharedContext} store={activeStore}>
        {children}
      </Provider>
    </ErrorBoundary>
  );
}

export default AppProvider;
