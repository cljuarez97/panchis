import { useStore } from '@/state/store';
import { Banner, Body, Heading, Page, Section } from '@/ui/kit';
import { ProfileForm } from '@/ui/profile-form';

export default function Setup() {
  const { dispatch, storageError } = useStore();
  return (
    <Page>
      <Heading level={1}>Preparar Panchis</Heading>
      <Body>Lo configura quien cuida. Después, esta pantalla se queda en casa con la persona.</Body>
      {storageError ? <Banner tone="danger">No se pueden guardar datos en este dispositivo.</Banner> : null}
      <Section title="Personas y contacto">
        <ProfileForm submit="Guardar y empezar" onSave={profile => dispatch({ type: 'saveProfile', profile })} />
      </Section>
      <Banner tone="warn" title="Qué no hace Panchis">No diagnostica, no sustituye a su equipo médico y no debe ser el único control de la medicación. Acuerda su uso con la persona o con quien la represente.</Banner>
    </Page>
  );
}
