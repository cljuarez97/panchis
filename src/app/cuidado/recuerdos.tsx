import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { longDate, parseKey } from '@/domain/dates';
import { newId } from '@/domain/ids';
import { ALBUM_MAX } from '@/domain/memories';
import { personSchema, type Memory, type Person } from '@/domain/model';
import { addPhoto, removePhoto } from '@/state/photos';
import { useStore } from '@/state/store';
import { Banner, Body, Button, Field, Heading, Item, Page, Row, Section } from '@/ui/kit';
import { Photo } from '@/ui/photo';

export default function CareMemories() {
  const { data } = useStore();
  const name = data.profile?.personName;
  return (
    <Page>
      <Heading level={1}>Recuerdos</Heading>
      <Section title="Álbum familiar">
        <Body>{`${name} verá cada foto con el nombre y tu frase. Nunca se le pregunta quién es.`}</Body>
        {data.album.map(person => <PersonItem key={person.id} person={person} />)}
        {data.album.length < ALBUM_MAX ? <PersonForm /> : <Body soft>{`El álbum está completo: ${ALBUM_MAX} personas.`}</Body>}
      </Section>
      <Section title={`Lo que ha contado ${name}`}>
        {data.memories.length === 0 ? <Body>Todavía no hay recuerdos. Cada día se le hace una pregunta distinta.</Body> : null}
        <Body soft>Oculta los que le causen tristeza: dejarán de aparecer en su pantalla.</Body>
        {[...data.memories].reverse().map(memory => <MemoryItem key={memory.id} memory={memory} />)}
      </Section>
    </Page>
  );
}

function Confirm({ label, question, name, onConfirm }: { label: string; question: string; name: string; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button label={label} hint={name} onPress={() => setAsking(true)} />;
  return (
    <>
      <Banner tone="danger">{question}</Banner>
      <Row>
        <Button kind="danger" label={`Sí, ${label.toLowerCase()}`} hint={name} onPress={onConfirm} />
        <Button label="Cancelar" onPress={() => setAsking(false)} />
      </Row>
    </>
  );
}

function PersonItem({ person }: { person: Person }) {
  const { dispatch } = useStore();
  const remove = () => {
    dispatch({ type: 'removePerson', id: person.id });
    if (person.photoId) removePhoto(person.photoId).catch(() => {});
  };
  return (
    <View style={s.entry}>
      <Item title={person.name} detail={person.about}>
        {person.photoId ? <Photo id={person.photoId} alt={`Foto de ${person.name}`} style={s.thumb} /> : null}
      </Item>
      <Confirm label="Quitar" name={person.name} question="Se borrará la foto de Panchis. La original sigue en tu galería." onConfirm={remove} />
    </View>
  );
}

function MemoryItem({ memory }: { memory: Memory }) {
  const { dispatch } = useStore();
  const date = longDate(parseKey(memory.date));
  return (
    <View style={s.entry}>
      <Item title={memory.text} detail={memory.hidden ? `${date}, oculto` : date} />
      <Row><Button label={memory.hidden ? 'Volver a mostrar' : 'Ocultar'} hint={date} onPress={() => dispatch({ type: 'hideMemory', id: memory.id, hidden: !memory.hidden })} /></Row>
      <Confirm label="Borrar" name={date} question="Este recuerdo se borrará para siempre." onConfirm={() => dispatch({ type: 'removeMemory', id: memory.id })} />
    </View>
  );
}

function PersonForm() {
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const [about, setAbout] = useState('');
  const [photoId, setPhotoId] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ name?: string; about?: string }>({});
  const [photoError, setPhotoError] = useState(false);
  const choose = async () => {
    try {
      const id = await addPhoto();
      setPhotoError(false);
      if (!id) return;
      if (photoId) await removePhoto(photoId);
      setPhotoId(id);
    } catch {
      setPhotoError(true);
    }
  };
  const save = () => {
    const result = personSchema.safeParse({ id: newId(), name, about, photoId });
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map(i => [i.path[0], i.message]).reverse()));
      return;
    }
    dispatch({ type: 'addPerson', person: result.data });
    setName(''); setAbout(''); setPhotoId(null); setErrors({});
  };
  return (
    <>
      <Field label="Nombre de quien aparece" value={name} onChangeText={setName} error={errors.name} maxLength={40} autoComplete="off" />
      <Field label="Quién es y algo para conversar" value={about} onChangeText={setAbout} error={errors.about} maxLength={120} placeholder="Ejemplo: Su nieto. Le gusta cocinar con usted." hint="Lo leerá tal como lo escribas. Háblale de usted." />
      {photoId ? <Photo id={photoId} alt="Foto elegida" style={s.preview} /> : null}
      {photoError ? <Banner tone="danger">No se pudo usar esa foto. Prueba con otra.</Banner> : null}
      <Row>
        <Button label={photoId ? 'Cambiar la foto' : 'Elegir foto'} onPress={choose} />
        <Button kind="primary" label="Añadir al álbum" onPress={save} />
      </Row>
    </>
  );
}

const s = StyleSheet.create({
  entry: { gap: 8, alignItems: 'stretch' },
  thumb: { width: 72, height: 72, borderRadius: 10 },
  preview: { width: '100%', height: 180, borderRadius: 12 },
});
