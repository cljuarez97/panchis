import { useState } from 'react';

import { backupName, lockBackup, openBackup, PASSWORD_MIN, type BackupProblem, type Photos } from '@/domain/backup';
import { dateKey, longDate, parseKey } from '@/domain/dates';
import type { AppData } from '@/domain/model';
import { exportPhotos, importPhotos, keepPhotos } from '@/state/photos';
import { useStore } from '@/state/store';
import { useNow } from '@/state/use-now';

import { canUseFiles, downloadText, pickText } from './files';
import { Banner, Body, Button, Field, Row, Section } from './kit';

const secret = { secureTextEntry: true, autoCapitalize: 'none', autoCorrect: false, autoComplete: 'off' } as const;
const problems: Record<BackupProblem, string> = {
  file: 'Este archivo no es una copia de Panchis.',
  password: 'La contraseña no coincide o el archivo está dañado.',
};

const photoIds = (data: AppData) => data.album.flatMap(p => p.photoId ?? []);

export function BackupSection() {
  const { data, dispatch } = useStore();
  const today = dateKey(useNow());
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [errors, setErrors] = useState<{ password?: string; repeat?: string }>({});
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle');
  if (!canUseFiles) return null;

  const create = async () => {
    if (status === 'busy') return;
    const found = {
      password: password.length < PASSWORD_MIN ? `Usa ${PASSWORD_MIN} caracteres o más.` : undefined,
      repeat: password === repeat ? undefined : 'Las contraseñas no coinciden.',
    };
    setErrors(found);
    if (found.password || found.repeat) { setStatus('idle'); return; }
    setStatus('busy');
    try {
      const photos = await exportPhotos(photoIds(data));
      downloadText(backupName(today), await lockBackup({ ...data, lastBackup: today }, photos, password));
      dispatch({ type: 'backedUp', date: today });
      setPassword(''); setRepeat('');
      setStatus('done');
    } catch {
      setStatus('failed');
    }
  };
  return (
    <Section title="Copia de seguridad">
      <Body>Descarga un archivo cifrado con todo lo guardado, incluidos los recuerdos y las fotos. Sirve para recuperarlo o pasarlo a otro celular.</Body>
      <Body soft>{data.lastBackup ? `Última copia: ${longDate(parseKey(data.lastBackup))}.` : 'Todavía no hay ninguna copia.'}</Body>
      <Field label="Contraseña de la copia" value={password} onChangeText={setPassword} error={errors.password} hint="Anótala en un lugar seguro. Sin ella, nadie puede abrir la copia." {...secret} />
      <Field label="Repite la contraseña" value={repeat} onChangeText={setRepeat} error={errors.repeat} {...secret} />
      <Button kind="primary" label={status === 'busy' ? 'Preparando…' : 'Descargar copia'} onPress={create} />
      {status === 'done' ? <Banner tone="ok">Copia lista. Comprueba que el archivo se guardó y ponlo fuera de este celular.</Banner> : null}
      {status === 'failed' ? <Banner tone="danger">No se pudo crear la copia en este navegador.</Banner> : null}
    </Section>
  );
}

export function RestoreSection({ onRestored }: { onRestored?: () => void }) {
  const { data, dispatch } = useStore();
  const [file, setFile] = useState<{ name: string; text: string } | null>(null);
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<{ data: AppData; photos: Photos } | null>(null);
  if (!canUseFiles) return null;

  const reset = () => { setFile(null); setPassword(''); setProblem(''); setFound(null); };
  const choose = async () => {
    try {
      const picked = await pickText();
      if (picked) { reset(); setFile(picked); }
    } catch {
      setProblem('No se pudo leer el archivo.');
    }
  };
  const open = async () => {
    if (!file || busy) return;
    setBusy(true); setProblem('');
    const result = await openBackup(file.text, password);
    setBusy(false);
    if (result.ok) setFound(result); else setProblem(problems[result.problem]);
  };
  const restore = async () => {
    if (!found) return;
    try {
      // Photos go first: if they do not fit, the current data stays as it was.
      await importPhotos(found.photos);
    } catch {
      reset();
      setProblem('No hay espacio en este dispositivo para las fotos de la copia.');
      return;
    }
    dispatch({ type: 'load', data: found.data });
    keepPhotos(photoIds(found.data)).catch(() => {});
    onRestored?.();
  };
  return (
    <Section title="Recuperar una copia">
      {found ? (
        <>
          <Body>{`Copia de ${found.data.profile?.personName}${found.data.lastBackup ? `, del ${longDate(parseKey(found.data.lastBackup))}` : ''}. Días anotados: ${found.data.wellbeing.length}. Sesiones: ${found.data.sessions.length}. Recuerdos: ${found.data.memories.length}. Personas del álbum: ${found.data.album.length}.`}</Body>
          {data.profile ? <Banner tone="danger">Reemplaza todo lo que hay ahora en este dispositivo. No se puede deshacer.</Banner> : null}
          <Body soft>Se usará el PIN que tenía la copia.</Body>
          <Row>
            <Button kind={data.profile ? 'danger' : 'primary'} label={data.profile ? 'Sí, reemplazar' : 'Usar esta copia'} onPress={restore} />
            <Button label="Cancelar" onPress={reset} />
          </Row>
        </>
      ) : (
        <>
          <Body>{file ? `Archivo: ${file.name}` : 'Elige el archivo que descargaste desde Ajustes.'}</Body>
          <Button label={file ? 'Elegir otro archivo' : 'Elegir archivo'} onPress={choose} />
          {file ? (
            <>
              <Field label="Contraseña de esa copia" value={password} onChangeText={setPassword} onSubmitEditing={open} {...secret} />
              <Button kind="primary" label={busy ? 'Abriendo…' : 'Abrir copia'} onPress={open} />
            </>
          ) : null}
          {problem ? <Banner tone="danger">{problem}</Banner> : null}
        </>
      )}
    </Section>
  );
}
