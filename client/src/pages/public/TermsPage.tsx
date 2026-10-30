import { Seo } from '@/components/Seo';
import { LegalLayout, type LegalSection } from '@/components/public/LegalLayout';

const sections: LegalSection[] = [
  {
    id: 'objeto',
    title: 'Objeto y aceptación',
    body: (
      <>
        <p>
          Estos términos describen las condiciones de uso de YUPPER Web y de las funciones digitales
          disponibles en este sitio. Al crear una cuenta o utilizar la plataforma, aceptas estas
          condiciones en su versión vigente.
        </p>
        <p>
          Si no estás de acuerdo con estas condiciones, no debes utilizar la plataforma. Este documento se
          encuentra en revisión y no sustituye la versión legal definitiva.
        </p>
      </>
    ),
  },
  {
    id: 'servicio',
    title: 'Estado y alcance del servicio',
    body: (
      <>
        <p>
          YUPPER se encuentra en desarrollo. Algunas funciones están disponibles y otras se identifican
          expresamente como próximas o en preparación. La plataforma no garantiza la disponibilidad
          inmediata de funciones no habilitadas.
        </p>
        <p>
          Las capacidades pueden cambiar, suspenderse o ampliarse sin que ello implique una obligación de
          conservar una función específica, salvo que la ley aplicable disponga lo contrario.
        </p>
      </>
    ),
  },
  {
    id: 'cuenta',
    title: 'Cuenta y acceso',
    body: (
      <>
        <p>
          Para utilizar determinadas funciones es necesario crear una cuenta con información veraz y
          mantenerla actualizada. El usuario es responsable de la confidencialidad de sus credenciales y de
          la actividad realizada desde su cuenta.
        </p>
        <p>
          La plataforma puede solicitar la verificación de datos o suspender cuentas ante indicios de uso
          indebido, fraude o incumplimiento de estas condiciones.
        </p>
      </>
    ),
  },
  {
    id: 'roles',
    title: 'Roles y comercios',
    body: (
      <>
        <p>
          Los roles disponibles son cliente, conductor, comercio y administrador. Cada rol accede
          únicamente a las funciones autorizadas por el servidor.
        </p>
        <p>
          El registro de un comercio no implica su aprobación automática. La plataforma puede revisar y
          aprobar, rechazar o suspender comercios conforme a sus procesos internos.
        </p>
      </>
    ),
  },
  {
    id: 'uso',
    title: 'Uso aceptable',
    body: (
      <>
        <p>No está permitido:</p>
        <ul>
          <li>Usar la plataforma para actividades ilícitas o contrarias a la buena fe.</li>
          <li>Intentar acceder a cuentas, paneles o datos sin autorización.</li>
          <li>Introducir código malicioso, automatizar abusivamente solicitudes o eludir límites.</li>
          <li>Publicar contenido ofensivo, fraudulento o que infrinja derechos de terceros.</li>
          <li>Suplantar la identidad de otra persona, comercio u organización.</li>
          <li>Extraer o reutilizar datos de la plataforma sin autorización.</li>
        </ul>
        <p>
          El incumplimiento puede dar lugar a la suspensión o cancelación de la cuenta y a las acciones
          legales que correspondan.
        </p>
      </>
    ),
  },
  {
    id: 'contenido',
    title: 'Contenido del usuario',
    body: (
      <>
        <p>
          El usuario conserva la titularidad de los contenidos que publica. Al cargar contenido, otorga a
          la plataforma la autorización necesaria para almacenarlo, mostrarlo y procesarlo con el fin de
          prestar el servicio.
        </p>
        <p>
          El usuario declara contar con los derechos necesarios sobre textos, imágenes y demás contenidos
          que publique, y responde por ellos.
        </p>
      </>
    ),
  },
  {
    id: 'propiedad',
    title: 'Propiedad intelectual',
    body: (
      <>
        <p>
          El nombre YUPPER, sus logotipos, elementos visuales, interfaz y demás materiales de la plataforma
          están protegidos por la legislación aplicable. Su uso requiere autorización previa.
        </p>
        <p>
          Nada en estos términos concede una licencia sobre la marca, la identidad visual o el código de la
          plataforma más allá del uso normal del servicio.
        </p>
      </>
    ),
  },
  {
    id: 'disponibilidad',
    title: 'Disponibilidad y cambios',
    body: (
      <>
        <p>
          La plataforma puede requerir mantenimiento, actualizaciones o correcciones. No se garantiza una
          disponibilidad ininterrumpida ni la ausencia de errores mientras el producto se encuentre en
          desarrollo.
        </p>
        <p>
          Los cambios relevantes en el servicio o en estas condiciones se comunicarán por los medios
          disponibles en la plataforma cuando corresponda.
        </p>
      </>
    ),
  },
  {
    id: 'terceros',
    title: 'Servicios de terceros',
    body: (
      <>
        <p>
          Cuando la aplicación Android esté publicada, su descarga podrá gestionarse a través de Google
          Play y estará sujeta a las condiciones de esa plataforma.
        </p>
        <p>
          Las integraciones de pagos, mapas o mensajería se encuentran previstas para etapas futuras y no
          forman parte de las funciones actuales.
        </p>
      </>
    ),
  },
  {
    id: 'responsabilidad',
    title: 'Limitación de responsabilidad',
    body: (
      <>
        <p>
          En la medida permitida por la ley aplicable, la plataforma no será responsable por daños
          indirectos, pérdida de oportunidades o interrupciones derivadas de causas ajenas a su control
          razonable.
        </p>
        <p>
          Esta cláusula está sujeta a revisión legal y no excluye responsabilidades que no puedan limitarse
          conforme a la normativa aplicable.
        </p>
      </>
    ),
  },
  {
    id: 'suspension',
    title: 'Suspensión y terminación',
    body: (
      <>
        <p>
          La plataforma puede suspender o cancelar el acceso ante incumplimientos, riesgos de seguridad,
          requerimientos legales o uso indebido. El usuario puede solicitar el cierre de su cuenta mediante
          el formulario de contacto.
        </p>
        <p>
          El procedimiento formal de cierre y conservación de datos se definirá en la versión legal
          definitiva.
        </p>
      </>
    ),
  },
  {
    id: 'ley',
    title: 'Legislación aplicable',
    body: (
      <>
        <p>
          La legislación aplicable, la jurisdicción competente y los mecanismos de resolución de
          controversias se encuentran pendientes de definición legal.
        </p>
        <p>
          Hasta su confirmación, cualquier consulta debe dirigirse mediante el formulario de contacto del
          sitio.
        </p>
      </>
    ),
  },
];

export function TermsPage() {
  return (
    <>
      <Seo
        title="Términos y condiciones — YUPPER"
        description="Condiciones de uso de la plataforma YUPPER. Documento en revisión."
        path="/terminos"
        noindex
      />
      <LegalLayout
        eyebrow="Términos"
        title="Términos y condiciones"
        description="Reglas generales para el uso de YUPPER Web y de las funciones disponibles."
        sections={sections}
      />
    </>
  );
}
