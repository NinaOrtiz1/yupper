import { Seo } from '@/components/Seo';
import { LegalLayout, type LegalSection } from '@/components/public/LegalLayout';

const sections: LegalSection[] = [
  {
    id: 'titular',
    title: 'Titular de la plataforma',
    body: (
      <>
        <p>
          YUPPER es el nombre de la plataforma digital presentada en este sitio. La información
          corporativa, la razón social, el registro fiscal, el domicilio y los datos de contacto formales
          están pendientes de confirmación oficial.
        </p>
        <p>
          Este sitio no publica datos societarios, direcciones ni correos que no hayan sido confirmados.
        </p>
      </>
    ),
  },
  {
    id: 'marca',
    title: 'Marca e identidad visual',
    body: (
      <>
        <p>
          Los logotipos, nombres comerciales, elementos gráficos y recursos visuales de YUPPER son parte de
          su identidad. Su reproducción, modificación o uso comercial requiere autorización previa.
        </p>
        <p>
          Las imágenes y recursos utilizados en este sitio corresponden a los materiales proporcionados para
          el proyecto YUPPER. No se presentan como contenido de terceros ni se atribuyen a marcas ajenas.
        </p>
      </>
    ),
  },
  {
    id: 'aplicacion',
    title: 'Aplicación móvil y tiendas',
    body: (
      <>
        <p>
          La aplicación Android se encuentra en preparación. No se publican enlaces de descarga hasta que
          exista una ficha oficial válida. Cuando esté disponible, el acceso se realizará exclusivamente a
          través de los canales oficiales que se indiquen en este sitio.
        </p>
        <p>
          Google Play es una plataforma de terceros y su uso está sujeto a sus propios términos.
        </p>
      </>
    ),
  },
  {
    id: 'contenido',
    title: 'Contenido del sitio',
    body: (
      <>
        <p>
          La información del sitio puede actualizarse, corregirse o retirarse sin previo aviso. Los textos
          marcados como propuestos o pendientes de aprobación no constituyen declaraciones oficiales
          definitivas.
        </p>
        <p>
          Las publicaciones de novedades reflejan el estado del proyecto en la fecha indicada y pueden no
          describir funciones actualmente disponibles.
        </p>
      </>
    ),
  },
  {
    id: 'consumidor',
    title: 'Información al usuario',
    body: (
      <>
        <p>
          Antes de contratar cualquier servicio de pago, el usuario deberá recibir la información
          aplicable sobre condiciones, precios, cancelación y atención al cliente. En esta versión no se
          procesan pagos.
        </p>
        <p>
          La información de contacto para atención y reclamaciones se publicará cuando los canales
          oficiales estén habilitados.
        </p>
      </>
    ),
  },
  {
    id: 'enlaces',
    title: 'Enlaces externos',
    body: (
      <>
        <p>
          El sitio puede incluir enlaces a plataformas de terceros. YUPPER no controla su contenido ni sus
          prácticas de privacidad, por lo que se recomienda revisar sus condiciones antes de utilizarlas.
        </p>
      </>
    ),
  },
  {
    id: 'contacto',
    title: 'Consultas legales',
    body: (
      <>
        <p>
          Las consultas relacionadas con este sitio, la marca o la información legal pueden enviarse a
          través del{' '}
          <a className="font-semibold text-navy-900 underline underline-offset-2 dark:text-white" href="/contacto">
            formulario de contacto
          </a>
          .
        </p>
        <p>
          Los datos formales del responsable legal y los plazos de atención se incorporarán antes de la
          operación comercial definitiva.
        </p>
      </>
    ),
  },
];

export function LegalPage() {
  return (
    <>
      <Seo
        title="Información legal — YUPPER"
        description="Información legal y corporativa de YUPPER. Documento en revisión."
        path="/legal"
        noindex
      />
      <LegalLayout
        eyebrow="Legal"
        title="Información legal"
        description="Datos de identificación, marca, aplicación móvil y canales formales de la plataforma."
        sections={sections}
      />
    </>
  );
}
