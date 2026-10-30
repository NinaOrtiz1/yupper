import { Seo } from '@/components/Seo';
import { LegalLayout, type LegalSection } from '@/components/public/LegalLayout';

const sections: LegalSection[] = [
  {
    id: 'responsable',
    title: 'Responsable del tratamiento',
    body: (
      <>
        <p>
          YUPPER es el nombre de la plataforma digital descrita en este sitio. La identidad legal del
          responsable, su domicilio y los datos de contacto formales se encuentran pendientes de
          confirmación y se incorporarán a este documento antes de la operación comercial.
        </p>
        <p>
          Mientras esos datos no estén confirmados, las consultas relacionadas con privacidad pueden
          enviarse mediante el formulario de contacto del sitio.
        </p>
      </>
    ),
  },
  {
    id: 'datos',
    title: 'Datos que podemos tratar',
    body: (
      <>
        <p>Según el uso de la plataforma, podemos tratar las siguientes categorías de datos:</p>
        <ul>
          <li>Datos de cuenta: nombre, apellidos, correo electrónico, teléfono y rol.</li>
          <li>Credenciales: contraseña almacenada exclusivamente como hash bcrypt.</li>
          <li>Datos de comercio: nombre del negocio, categoría, descripción, dirección y teléfono.</li>
          <li>Datos de solicitudes: tipo de servicio, dirección indicada, notas y estado.</li>
          <li>Contenido generado: productos, imágenes cargadas y mensajes de contacto.</li>
          <li>Datos técnicos de seguridad: registros de actividad, fecha, acción y dirección IP.</li>
        </ul>
        <p>
          No solicitamos datos de tarjetas ni información financiera porque los pagos no están habilitados
          en esta versión.
        </p>
      </>
    ),
  },
  {
    id: 'finalidades',
    title: 'Finalidades del tratamiento',
    body: (
      <>
        <p>Los datos se utilizan para:</p>
        <ul>
          <li>Crear y autenticar cuentas, y mantener la sesión activa.</li>
          <li>Prestar las funciones disponibles según el rol del usuario.</li>
          <li>Gestionar solicitudes, productos, comercios y notificaciones.</li>
          <li>Revisar y aprobar solicitudes de comercios.</li>
          <li>Atender mensajes enviados mediante el formulario de contacto.</li>
          <li>Prevenir abuso, investigar incidentes y proteger la plataforma.</li>
        </ul>
        <p>No utilizamos los datos para publicidad de terceros en esta versión.</p>
      </>
    ),
  },
  {
    id: 'base',
    title: 'Base para el tratamiento',
    body: (
      <>
        <p>
          El tratamiento se sustenta en la relación con el usuario, el consentimiento otorgado al crear la
          cuenta o enviar un mensaje, y el interés legítimo en mantener la seguridad de la plataforma.
        </p>
        <p>
          La base legal definitiva y los textos que la describen están pendientes de revisión jurídica.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies y almacenamiento local',
    body: (
      <>
        <p>
          La plataforma utiliza una cookie de sesión httpOnly, necesaria para autenticar al usuario y
          mantener el acceso. También utiliza almacenamiento local del navegador para recordar la
          preferencia de tema claro u oscuro.
        </p>
        <p>
          Esta versión no incorpora cookies publicitarias ni herramientas de analítica de terceros. Si se
          agregan en el futuro, este documento deberá actualizarse antes de su activación.
        </p>
      </>
    ),
  },
  {
    id: 'conservacion',
    title: 'Conservación de la información',
    body: (
      <>
        <p>
          Los datos de cuenta se conservan mientras la cuenta permanezca activa y durante el tiempo
          necesario para cumplir obligaciones aplicables. Los registros técnicos y mensajes de contacto se
          conservan por el tiempo necesario para atender la finalidad correspondiente.
        </p>
        <p>
          Los plazos específicos de conservación están pendientes de definición legal y deberán constar en
          la versión definitiva.
        </p>
      </>
    ),
  },
  {
    id: 'comparticion',
    title: 'Comunicación de datos',
    body: (
      <>
        <p>
          No vendemos datos personales. Algunos datos pueden ser tratados por proveedores de
          infraestructura estrictamente necesarios para operar la plataforma, siempre bajo obligaciones de
          confidencialidad y seguridad.
        </p>
        <p>
          En esta versión no se han integrado proveedores de publicidad, analítica comercial ni pagos.
        </p>
      </>
    ),
  },
  {
    id: 'seguridad',
    title: 'Medidas de seguridad',
    body: (
      <>
        <p>La implementación actual incluye, entre otras medidas:</p>
        <ul>
          <li>Contraseñas cifradas con bcrypt.</li>
          <li>Sesiones mediante cookie httpOnly y tokens firmados.</li>
          <li>Invalidación de sesiones al cambiar la contraseña o suspender una cuenta.</li>
          <li>Validación de roles y permisos en el servidor.</li>
          <li>Límites de solicitudes y verificación de origen para reducir abusos.</li>
          <li>Validación de archivos cargados y almacenamiento controlado.</li>
        </ul>
        <p>
          Ningún sistema es completamente infalible. Si detectas un incidente, repórtalo mediante el
          formulario de contacto sin incluir contraseñas ni datos sensibles.
        </p>
      </>
    ),
  },
  {
    id: 'derechos',
    title: 'Derechos del usuario',
    body: (
      <>
        <p>
          Dependiendo de la legislación aplicable, el usuario puede solicitar acceso, rectificación,
          actualización, oposición o eliminación de sus datos.
        </p>
        <p>
          Las solicitudes pueden enviarse mediante el formulario de contacto. El procedimiento formal, los
          plazos de respuesta y el canal definitivo están pendientes de definición legal.
        </p>
      </>
    ),
  },
  {
    id: 'menores',
    title: 'Menores de edad',
    body: (
      <>
        <p>
          La plataforma no está dirigida a menores de edad. La edad mínima definitiva y el procedimiento de
          verificación se establecerán en la versión legal final.
        </p>
      </>
    ),
  },
  {
    id: 'cambios',
    title: 'Cambios a este aviso',
    body: (
      <>
        <p>
          Este documento puede actualizarse cuando cambien las funciones de la plataforma o la información
          legal. La versión vigente se publicará en esta misma dirección.
        </p>
        <p>
          La fecha oficial de entrada en vigor y el mecanismo de notificación de cambios están pendientes
          de confirmación.
        </p>
      </>
    ),
  },
  {
    id: 'contacto',
    title: 'Contacto',
    body: (
      <>
        <p>
          Para consultas relacionadas con privacidad, utiliza el{' '}
          <a className="font-semibold text-navy-900 underline underline-offset-2 dark:text-white" href="/contacto">
            formulario de contacto
          </a>
          . No compartas contraseñas ni información sensible a través de ese formulario.
        </p>
        <p>
          El correo electrónico oficial de privacidad se publicará cuando la información sea confirmada.
        </p>
      </>
    ),
  },
];

export function PrivacyPage() {
  return (
    <>
      <Seo
        title="Política de privacidad — YUPPER"
        description="Información sobre el tratamiento de datos en la plataforma YUPPER. Documento en revisión."
        path="/privacidad"
        noindex
      />
      <LegalLayout
        eyebrow="Privacidad"
        title="Política de privacidad"
        description="Cómo se recopilan, utilizan y protegen los datos dentro de la plataforma YUPPER."
        sections={sections}
      />
    </>
  );
}
