import { useStore } from '@/state/store';
import { RestoreSection } from '@/ui/backup';
import { Banner, Body, Heading, Page, Section } from '@/ui/kit';
import { ProfileForm } from '@/ui/profile-form';

export default function Setup() {
  const { dispatch, storageError } = useStore();
  return (
    <Page alone>
      <Heading level={1}>Preparar Panchis</Heading>
      <Body>Sirve en celular y en tableta. Lo configura quien cuida; después, deja abierta la pantalla de la persona.</Body>
      {storageError ? <Banner tone="danger">No se pueden guardar datos en este dispositivo.</Banner> : null}
      <Section title="Personas y contacto">
        <ProfileForm submit="Guardar y empezar" onSave={profile => dispatch({ type: 'saveProfile', profile })} />
      </Section>
      <RestoreSection />
      <Banner tone="warn" title="Qué no hace Panchis">No diagnostica, no sustituye a su equipo médico y no debe ser el único control de la medicación. Acuerda su uso con la persona o con quien la represente.</Banner>
    </Page>
  );
}
