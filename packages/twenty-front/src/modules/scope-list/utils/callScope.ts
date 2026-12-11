import { type ScopeOperations } from '~/generated/scope';
import { REACT_APP_SERVER_BASE_URL } from '~/config';

export const callScope = async <TOperation extends keyof ScopeOperations>(
  operation: TOperation,
  input: ScopeOperations[TOperation]['input'],
  signal?: AbortSignal,
): Promise<ScopeOperations[TOperation]['output']> => {
  const response = await fetch(
    `${REACT_APP_SERVER_BASE_URL}/scope/api/${operation}`,
    {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(`${operation} answered ${response.status}`);
  }

  return response.json();
};
