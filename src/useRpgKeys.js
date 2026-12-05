import { useCallback, useEffect, useRef, useState } from "react";
import { KEY_ACTIONS, decodeKeys, encodeKeys, loadKeys, saveKeys } from "./game/keys.js";
import { loadChar } from "./game/rpg.js";
import { ledger } from "./net/api.js";
import { TEST_MODE } from "./net/testMode.js";

// 서버 이동으로 화면이 바뀌어도 같은 캐릭터의 앞선 저장이 먼저 끝나게 한다.
const pending = new Map();
function saveRemote(account, binds, ifMissing = false) {
  const write = () => ledger("rpg_keys_save", {
    ...account, p_binds: encodeKeys(binds), p_if_missing: ifMissing,
  });
  const previous = pending.get(account.p_name);
  const request = previous ? previous.then(write) : write();
  pending.set(account.p_name, request);
  request.then(() => {
    if (pending.get(account.p_name) === request) pending.delete(account.p_name);
  });
  return request;
}

export function useRpgKeys(onRestore) {
  const [account] = useState(() => {
    const c = loadChar();
    return c?.linked && c.tok && !TEST_MODE ? { p_name: c.name, p_token: c.tok } : null;
  });
  const [binds, setBinds] = useState(loadKeys);
  const bindsRef = useRef(binds);
  const [status, setStatus] = useState(account ? "loading" : "local");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const latestSave = useRef(null);

  useEffect(() => {
    if (!account) return;
    let active = true;
    async function restore() {
      await pending.get(account.p_name);
      if (!active) return;
      let result = await ledger("rpg_keys_load", account);
      if (!active) return;
      const local = bindsRef.current;
      // 먼저 쓰던 기기의 키를 가져오되 이미 계정에 있는 설정은 보존한다.
      if (result?.ok && result.binds === null && KEY_ACTIONS.some(({ id, keys }) => keys.some((key, i) => key !== local[id][i]))) {
        result = await saveRemote(account, local, true);
      }
      if (!active) return;
      if (!result?.ok) return setStatus("loadError");
      if (result.binds) {
        onRestore.current?.();
        bindsRef.current = decodeKeys(result.binds);
        setBinds(bindsRef.current);
      }
      setStatus(result.binds ? "saved" : "ready");
    }
    restore();
    return () => { active = false; };
  }, [account, loadAttempt, onRestore]);

  const persist = useCallback(async (next) => {
    if (!account) return;
    const request = saveRemote(account, next);
    latestSave.current = request;
    setStatus("saving");
    const result = await request;
    if (latestSave.current === request) setStatus(result?.ok ? "saved" : "saveError");
  }, [account]);

  const changeBinds = useCallback((update) => {
    const next = update(bindsRef.current);
    if (next === bindsRef.current) return;
    bindsRef.current = next;
    setBinds(next);
    if (!TEST_MODE) saveKeys(next);
    persist(next);
  }, [persist]);

  const retry = () => {
    if (status === "saveError") return persist(bindsRef.current);
    setStatus("loading");
    setLoadAttempt((n) => n + 1);
  };
  return { binds, bindsRef, changeBinds, status, retry };
}
