import { createContext, useMemo, ReactNode } from 'react';

// project imports
import config from 'config';
import { useLocalStorage } from 'hooks/useLocalStorage';

// ==============================|| CONFIG CONTEXT ||============================== //

interface ConfigContextType {
  state: typeof config;
  setState: (newState: typeof config) => void;
  setField: (field: keyof typeof config, value: any) => void;
  resetState: () => void;
}

export const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

// ==============================|| CONFIG PROVIDER ||============================== //

interface ConfigProviderProps {
  children: ReactNode;
}

export function ConfigProvider({ children }: ConfigProviderProps) {
  const { state, setState, setField, resetState } = useLocalStorage('berry-config-vite-js', config);

  const memoizedValue = useMemo(() => ({ state, setState, setField, resetState }), [state, setField, setState, resetState]);

  return <ConfigContext.Provider value={memoizedValue}>{children}</ConfigContext.Provider>;
}
