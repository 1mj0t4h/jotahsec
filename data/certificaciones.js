/* jotahsec · Sección "Certificaciones"
   Contenido original de jotahsec bajo licencia CC BY 4.0 (ver LICENSE-CONTENT.md).
   Los nombres de normas y organizaciones pertenecen a sus titulares y se usan solo para identificarlas.

   Para marcar una tarjeta como privada, cambia `privado: false` por `privado: true`. */
(window.JOTAHSEC_SECCIONES = window.JOTAHSEC_SECCIONES || []).push({
  id: 'certificaciones',
  titulo: 'Certificaciones',
  descripcion: 'Certificaciones e informes de auditoría que una organización puede obtener para demostrar que gestiona bien la seguridad.',
  items: [

    /* ------------------------------------------------------------------ */
    {
      id: 'iso-27001',
      titulo: 'ISO/IEC 27001',
      subtitulo: 'Seguridad de la información',
      icono: 'seal',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>Es la norma internacional que define los requisitos de un <strong>Sistema de Gestión de Seguridad de la Información (SGSI)</strong>. No dice qué tecnología usar: exige que la organización identifique sus riesgos, decida cómo tratarlos y demuestre que lo hace de forma ordenada, medible y con mejora continua.</p>
<p>La versión vigente es <strong>ISO/IEC 27001:2022</strong>. Su Anexo A reúne 93 controles de referencia agrupados en cuatro temas: organizacionales, de personas, físicos y tecnológicos. El detalle de cómo aplicar cada control se describe en la norma complementaria ISO/IEC 27002.</p>

<h2>¿Para qué sirve?</h2>
<ul>
  <li><strong>Generar confianza:</strong> es el sello de seguridad más reconocido a nivel mundial y suele pedirse en licitaciones y en contratos con grandes clientes.</li>
  <li><strong>Ordenar la seguridad:</strong> obliga a tener inventario de activos, análisis de riesgos, políticas, roles y responsabilidades definidos.</li>
  <li><strong>Reducir cuestionarios:</strong> un certificado vigente responde de antemano a buena parte de las preguntas de seguridad de los clientes.</li>
  <li><strong>Servir de base:</strong> otras normas (27017, 27018, 27701) se construyen sobre el SGSI de 27001.</li>
</ul>

<h2>¿A quién aplica?</h2>
<p>A cualquier organización, de cualquier tamaño o sector, que maneje información que valga la pena proteger. Es especialmente habitual en empresas de software, servicios en la nube, consultoras, fintech y proveedores de servicios gestionados.</p>

<h2>Cómo conseguirla</h2>
<ol>
  <li><strong>Definir el alcance:</strong> qué procesos, sedes, productos y equipos entran en el SGSI.</li>
  <li><strong>Obtener el compromiso de la dirección</strong> y nombrar responsables.</li>
  <li><strong>Evaluar los riesgos</strong> con una metodología documentada y decidir cómo tratarlos.</li>
  <li><strong>Elaborar la Declaración de Aplicabilidad (SoA):</strong> qué controles del Anexo A aplican, cuáles no y por qué.</li>
  <li><strong>Implementar controles y políticas</strong>, capacitar al personal y generar evidencias de que funcionan.</li>
  <li><strong>Hacer una auditoría interna y una revisión por la dirección.</strong></li>
  <li><strong>Contratar un organismo de certificación acreditado</strong>, que realiza la auditoría en dos etapas: la etapa 1 revisa la documentación y la preparación; la etapa 2 verifica que el sistema opera en la práctica.</li>
  <li><strong>Cerrar las no conformidades</strong> que se detecten y recibir el certificado.</li>
</ol>
<div class="callout">Conviene verificar que el organismo certificador esté acreditado por una entidad miembro del IAF (Foro Internacional de Acreditación). Un certificado emitido sin acreditación reconocida suele tener poco valor ante clientes y auditores.</div>

<h2>Vigencia y mantenimiento</h2>
<ul>
  <li>El certificado dura <strong>tres años</strong>.</li>
  <li>Cada año hay una <strong>auditoría de seguimiento</strong> y, al tercer año, una <strong>auditoría de recertificación</strong>.</li>
  <li>Los certificados basados en la versión 2013 dejaron de ser válidos al terminar el periodo de transición, el 31 de octubre de 2025.</li>
</ul>

<h2>Errores comunes</h2>
<ul>
  <li>Elegir un alcance tan pequeño que el certificado no cubre lo que el cliente realmente usa.</li>
  <li>Tratar la norma como un proyecto de documentación en lugar de un sistema que opera todo el año.</li>
  <li>Copiar plantillas de políticas sin adaptarlas: el auditor pedirá evidencia de que se cumplen.</li>
</ul>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.iso.org/standard/27001">ISO · ISO/IEC 27001</a></li>
    <li><a href="https://iaf.nu/">IAF · Foro Internacional de Acreditación</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iso-27017',
      titulo: 'ISO/IEC 27017',
      subtitulo: 'Controles de seguridad para servicios en la nube',
      icono: 'cloud',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>Es un código de buenas prácticas que <strong>adapta los controles de ISO/IEC 27002 al mundo de la nube</strong>. Explica cómo se reparten las responsabilidades de seguridad entre el proveedor del servicio cloud y su cliente, y añade controles propios de la nube, como la separación entre clientes en entornos compartidos o la protección de las consolas de administración.</p>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Aclarar el <strong>modelo de responsabilidad compartida</strong>: qué protege el proveedor y qué debe proteger el cliente.</li>
  <li>Demostrar que un servicio SaaS, PaaS o IaaS aplica controles pensados específicamente para la nube.</li>
  <li>Dar a los clientes argumentos concretos para sus propias evaluaciones de riesgo de proveedores.</li>
</ul>

<h2>¿A quién aplica?</h2>
<p>A proveedores de servicios en la nube de cualquier tipo y también a organizaciones que consumen servicios cloud y quieren gestionar bien su parte de la responsabilidad.</p>

<h2>Cómo conseguirla</h2>
<p>ISO/IEC 27017 es una guía, no un sistema de gestión por sí mismo. En la práctica se certifica <strong>junto con ISO/IEC 27001</strong>:</p>
<ol>
  <li>Tener (o construir) un SGSI conforme a ISO/IEC 27001.</li>
  <li>Incluir en el análisis de riesgos y en la Declaración de Aplicabilidad los controles y orientaciones de 27017.</li>
  <li>Documentar la responsabilidad compartida y comunicarla a los clientes.</li>
  <li>Pedir al organismo certificador que evalúe 27017 dentro del mismo alcance; el resultado suele ser un certificado 27001 que menciona la conformidad con 27017, o un certificado complementario.</li>
</ol>

<h2>Vigencia y mantenimiento</h2>
<p>Sigue el mismo ciclo que el certificado ISO/IEC 27001 asociado: tres años con auditorías anuales de seguimiento.</p>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.iso.org/standard/43757.html">ISO · ISO/IEC 27017</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iso-27018',
      titulo: 'ISO/IEC 27018',
      subtitulo: 'Protección de datos personales en la nube pública',
      icono: 'cloud',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>Es un código de buenas prácticas para proveedores de nube pública que <strong>tratan datos personales por cuenta de sus clientes</strong> (lo que en privacidad se llama “encargado del tratamiento”). Complementa a ISO/IEC 27002 con controles enfocados en privacidad.</p>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Comprometer al proveedor a <strong>usar los datos personales solo según las instrucciones del cliente</strong> y nunca para fines propios, como publicidad.</li>
  <li>Dar transparencia sobre subencargados, ubicación de los datos y gestión de incidentes que afecten datos personales.</li>
  <li>Facilitar el cumplimiento de leyes de protección de datos, como el RGPD europeo o las leyes nacionales de cada país.</li>
</ul>

<h2>¿A quién aplica?</h2>
<p>A proveedores SaaS, PaaS o IaaS que alojan o procesan datos personales de los clientes de sus clientes.</p>

<h2>Cómo conseguirla</h2>
<ol>
  <li>Partir de un SGSI certificado o en proceso de certificación bajo ISO/IEC 27001.</li>
  <li>Incorporar los controles de 27018 al análisis de riesgos y a la Declaración de Aplicabilidad.</li>
  <li>Revisar contratos y avisos: devolución y borrado de datos, notificación de incidentes, lista de subencargados.</li>
  <li>Incluir 27018 en el alcance de la auditoría del organismo certificador.</li>
</ol>

<h2>Relación con otras normas</h2>
<p>27018 se centra en la nube pública. Para un sistema de gestión de privacidad completo, que cubra también a la organización como responsable del tratamiento, se usa ISO/IEC 27701.</p>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.iso.org/standard/76559.html">ISO · ISO/IEC 27018</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iso-27701',
      titulo: 'ISO/IEC 27701',
      subtitulo: 'Gestión de la privacidad de la información',
      icono: 'privacy',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>Define un <strong>Sistema de Gestión de Privacidad de la Información (PIMS)</strong>. Establece requisitos y controles tanto para quien decide sobre los datos personales (responsable) como para quien los trata por encargo (encargado).</p>
<p>La primera edición (2019) era una extensión de ISO/IEC 27001. La edición de 2025 la convierte en una norma de sistema de gestión que puede aplicarse por sí sola, aunque sigue encajando de forma natural con un SGSI existente.</p>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Demostrar un programa de privacidad estructurado, auditable y con mejora continua.</li>
  <li>Apoyar el cumplimiento de leyes de protección de datos, ya que sus controles se relacionan con principios como base legal, minimización, derechos de los titulares y transferencias.</li>
  <li>Reducir el esfuerzo de responder a evaluaciones de privacidad de clientes y socios.</li>
</ul>

<h2>Cómo conseguirla</h2>
<ol>
  <li>Inventariar los tratamientos de datos personales y el rol de la organización en cada uno.</li>
  <li>Evaluar riesgos de privacidad, incluidos los riesgos para las personas, no solo para la empresa.</li>
  <li>Implementar los controles aplicables a responsables y/o encargados.</li>
  <li>Realizar auditoría interna y revisión por la dirección.</li>
  <li>Certificar con un organismo acreditado; muchas organizaciones lo hacen en la misma auditoría que ISO/IEC 27001.</li>
</ol>

<div class="callout">Una certificación de privacidad ayuda a demostrar diligencia, pero no sustituye el cumplimiento de la ley aplicable ni la opinión de un asesor jurídico.</div>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.iso.org/search.html?q=27701">ISO · búsqueda de ISO/IEC 27701</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iso-42001',
      titulo: 'ISO/IEC 42001',
      subtitulo: 'Gestión de sistemas de inteligencia artificial',
      icono: 'chip',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>Publicada en 2023, es la primera norma certificable para un <strong>Sistema de Gestión de Inteligencia Artificial (SGIA)</strong>. Sigue la misma estructura que ISO/IEC 27001, por lo que se integra bien con un SGSI existente.</p>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Gobernar el desarrollo, la compra y el uso de sistemas de IA de forma responsable.</li>
  <li>Evaluar riesgos e <strong>impactos de la IA</strong> sobre personas y sociedad: sesgos, transparencia, seguridad, privacidad y supervisión humana.</li>
  <li>Prepararse para regulaciones de IA y para las preguntas de clientes sobre cómo se usan sus datos en modelos.</li>
</ul>

<h2>¿A quién aplica?</h2>
<p>A organizaciones que desarrollan productos con IA, que la integran en sus servicios o que la usan en procesos internos relevantes.</p>

<h2>Cómo conseguirla</h2>
<ol>
  <li>Inventariar los sistemas de IA y definir el alcance y el rol de la organización (desarrollador, proveedor, usuario).</li>
  <li>Definir una política de IA y responsabilidades claras.</li>
  <li>Realizar evaluaciones de riesgo y de impacto de los sistemas de IA.</li>
  <li>Aplicar los controles de su anexo sobre datos, ciclo de vida, transparencia y relación con terceros.</li>
  <li>Auditoría interna, revisión por la dirección y auditoría de certificación en dos etapas por un organismo acreditado.</li>
</ol>

<h2>Relación con otros marcos</h2>
<p>Se complementa bien con el <strong>NIST AI RMF</strong> (gestión de riesgos de IA) y con <strong>MITRE ATLAS</strong> (amenazas técnicas contra sistemas de IA). Ver la sección de marcos de referencia.</p>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.iso.org/standard/42001">ISO · ISO/IEC 42001</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iso-22301',
      titulo: 'ISO 22301',
      subtitulo: 'Continuidad del negocio',
      icono: 'continuity',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>Es la norma internacional para un <strong>Sistema de Gestión de Continuidad del Negocio (SGCN)</strong>. Su objetivo es que la organización pueda seguir entregando sus productos y servicios críticos durante y después de una interrupción grave: un ciberataque, la caída de un proveedor, un desastre natural o una falla masiva de infraestructura.</p>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Identificar qué procesos son críticos y cuánto tiempo pueden estar detenidos.</li>
  <li>Definir objetivos de recuperación, como el tiempo máximo de recuperación (RTO) y la pérdida de datos tolerable (RPO).</li>
  <li>Preparar, documentar y <strong>probar</strong> planes de continuidad y de recuperación.</li>
  <li>Complementar la seguridad: un ransomware no solo es un incidente de seguridad, también es una interrupción del negocio.</li>
</ul>

<h2>Cómo conseguirla</h2>
<ol>
  <li>Definir el alcance y el contexto de la organización.</li>
  <li>Realizar un <strong>análisis de impacto en el negocio (BIA)</strong> y una evaluación de riesgos.</li>
  <li>Diseñar estrategias y planes de continuidad.</li>
  <li>Ejecutar ejercicios y pruebas periódicas y documentar los resultados.</li>
  <li>Auditoría interna, revisión por la dirección y auditoría de certificación por un organismo acreditado.</li>
</ol>

<h2>Vigencia y mantenimiento</h2>
<p>Certificado de tres años con auditorías de seguimiento anuales. Los planes deben probarse con regularidad; un plan nunca ejercitado rara vez funciona cuando se necesita.</p>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.iso.org/standard/75106.html">ISO · ISO 22301</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'soc-2',
      titulo: 'SOC 2',
      subtitulo: 'Informe de controles de una organización de servicios',
      icono: 'report',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>SOC 2 es un <strong>informe de atestación</strong> emitido por una firma de contadores públicos independiente, bajo las normas del AICPA (Instituto Estadounidense de Contadores Públicos). Evalúa los controles de una organización que presta servicios a terceros frente a los <strong>Criterios de Servicios de Confianza</strong> (Trust Services Criteria).</p>
<div class="callout">Técnicamente SOC 2 no es una “certificación”: es un informe con la opinión de un auditor. En el mercado se le suele llamar certificación de forma coloquial.</div>

<h2>Los criterios</h2>
<div class="table-wrap">
<table>
  <thead><tr><th>Criterio</th><th>Qué evalúa</th></tr></thead>
  <tbody>
    <tr><td><strong>Seguridad</strong></td><td>Protección contra accesos no autorizados. Es obligatorio en todo informe SOC 2.</td></tr>
    <tr><td>Disponibilidad</td><td>Que el sistema esté operativo según lo comprometido.</td></tr>
    <tr><td>Integridad del procesamiento</td><td>Que el procesamiento sea completo, válido, exacto y oportuno.</td></tr>
    <tr><td>Confidencialidad</td><td>Protección de la información designada como confidencial.</td></tr>
    <tr><td>Privacidad</td><td>Tratamiento adecuado de los datos personales.</td></tr>
  </tbody>
</table>
</div>

<h2>Tipo I y Tipo II</h2>
<ul>
  <li><strong>Tipo I:</strong> evalúa si los controles están bien diseñados en una fecha concreta. Es más rápido y suele usarse como primer paso.</li>
  <li><strong>Tipo II:</strong> evalúa además si los controles <strong>funcionaron de forma efectiva durante un periodo</strong>, normalmente entre 3 y 12 meses. Es el que la mayoría de clientes exige.</li>
</ul>

<h2>¿Para qué sirve?</h2>
<p>Es el estándar de facto para que empresas SaaS y proveedores de tecnología, sobre todo los que venden en Norteamérica, demuestren a sus clientes que protegen sus datos. El informe es detallado y se comparte normalmente <strong>bajo acuerdo de confidencialidad</strong>.</p>

<h2>Cómo conseguirlo</h2>
<ol>
  <li>Definir el sistema y los criterios que entrarán en el alcance.</li>
  <li>Hacer un análisis de brechas (<em>readiness</em>) frente a los criterios.</li>
  <li>Implementar los controles faltantes y empezar a generar evidencias.</li>
  <li>Contratar una firma de CPA independiente con experiencia en SOC.</li>
  <li>Obtener un Tipo I (opcional) y luego cubrir un periodo de observación para el Tipo II.</li>
</ol>

<h2>Vigencia y mantenimiento</h2>
<p>No “caduca” formalmente, pero los clientes esperan un informe reciente: lo habitual es repetir la auditoría Tipo II <strong>cada año</strong>, encadenando periodos para no dejar huecos de cobertura.</p>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.aicpa-cima.com/resources/landing/system-and-organization-controls-soc-suite-of-services">AICPA &amp; CIMA · Servicios SOC</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'soc-3',
      titulo: 'SOC 3',
      subtitulo: 'Informe de confianza de uso público',
      icono: 'publicReport',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>SOC 3 es un informe que usa los <strong>mismos Criterios de Servicios de Confianza que SOC 2</strong>, pero pensado para el público general. Contiene la opinión del auditor y una descripción resumida del sistema, sin el detalle de las pruebas realizadas ni de los controles uno a uno.</p>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Puede <strong>publicarse libremente</strong>, por ejemplo en la página de seguridad o el centro de confianza de la empresa.</li>
  <li>Sirve como carta de presentación en etapas tempranas de venta, antes de firmar un acuerdo de confidencialidad para compartir el SOC 2.</li>
  <li>Comunica de forma sencilla a clientes, inversionistas y usuarios que existe una auditoría independiente.</li>
</ul>

<h2>Diferencias con SOC 2</h2>
<div class="table-wrap">
<table>
  <thead><tr><th></th><th>SOC 2</th><th>SOC 3</th></tr></thead>
  <tbody>
    <tr><td>Audiencia</td><td>Clientes y sus auditores, con uso restringido</td><td>Público general</td></tr>
    <tr><td>Detalle</td><td>Controles, pruebas y resultados</td><td>Opinión y resumen del sistema</td></tr>
    <tr><td>Distribución</td><td>Normalmente bajo NDA</td><td>Libre</td></tr>
  </tbody>
</table>
</div>

<h2>Cómo conseguirlo</h2>
<p>Se obtiene a partir de un examen equivalente al de un SOC 2 Tipo II. Muchas organizaciones piden a su firma auditora emitir ambos informes en el mismo ciclo, con un costo adicional reducido.</p>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.aicpa-cima.com/resources/landing/system-and-organization-controls-soc-suite-of-services">AICPA &amp; CIMA · Servicios SOC</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'pci-dss',
      titulo: 'PCI DSS',
      subtitulo: 'Seguridad de datos de tarjetas de pago',
      icono: 'card',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>PCI DSS (Payment Card Industry Data Security Standard) es el estándar de seguridad que deben cumplir todas las entidades que <strong>almacenan, procesan o transmiten datos de tarjetas de pago</strong>, o que pueden afectar su seguridad. Lo mantiene el PCI Security Standards Council, fundado por las principales marcas de tarjetas. La versión vigente es la <strong>4.0.1</strong>.</p>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Proteger los datos del titular de la tarjeta y reducir el fraude.</li>
  <li>Cumplir las exigencias contractuales de bancos adquirentes y marcas de pago. No cumplir puede implicar multas o perder la capacidad de aceptar tarjetas.</li>
</ul>

<h2>Estructura</h2>
<p>El estándar se organiza en <strong>12 requisitos</strong> agrupados en seis objetivos: redes y sistemas seguros, protección de los datos de cuenta, gestión de vulnerabilidades, control de acceso, monitoreo y pruebas, y política de seguridad. La versión 4 permite además un <strong>enfoque personalizado</strong> para cumplir el objetivo de un requisito con controles alternativos justificados.</p>

<h2>Cómo cumplirlo</h2>
<ol>
  <li><strong>Determinar el alcance:</strong> el entorno de datos del titular de la tarjeta (CDE) y todo lo conectado a él. Reducirlo, por ejemplo con tokenización o pasarelas de pago externas, es la mejor estrategia.</li>
  <li><strong>Conocer el nivel:</strong> las marcas de tarjetas y el banco adquirente definen niveles según el volumen de transacciones.</li>
  <li><strong>Validar el cumplimiento:</strong>
    <ul>
      <li>Las entidades de mayor volumen requieren un <strong>Informe de Cumplimiento (ROC)</strong> elaborado por un Evaluador de Seguridad Calificado (QSA).</li>
      <li>Las demás suelen completar un <strong>Cuestionario de Autoevaluación (SAQ)</strong> del tipo que corresponda a su forma de aceptar pagos.</li>
    </ul>
  </li>
  <li>Emitir la <strong>Atestación de Cumplimiento (AOC)</strong> y, si aplica, pasar escaneos trimestrales de vulnerabilidades externos realizados por un ASV aprobado.</li>
</ol>

<h2>Vigencia y mantenimiento</h2>
<p>La validación es <strong>anual</strong>, pero el estándar espera que la seguridad sea continua: escaneos trimestrales, revisiones periódicas de accesos y registros, y pruebas de penetración regulares.</p>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.pcisecuritystandards.org/">PCI Security Standards Council</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'csa-star',
      titulo: 'CSA STAR',
      subtitulo: 'Registro de seguridad en la nube',
      icono: 'star',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>STAR (Security, Trust, Assurance and Risk) es un programa de la <strong>Cloud Security Alliance</strong> que publica en un registro público el nivel de seguridad de proveedores de servicios en la nube. Se apoya en la <strong>Cloud Controls Matrix (CCM)</strong>, un conjunto de controles específicos para la nube relacionados con otras normas como ISO/IEC 27001, NIST o PCI DSS.</p>

<h2>Niveles</h2>
<ul>
  <li><strong>Nivel 1 · Autoevaluación:</strong> el proveedor completa y publica un cuestionario de evaluación basado en la CCM. Es gratuito y rápido, pero no hay verificación de un tercero.</li>
  <li><strong>Nivel 2 · Evaluación de un tercero:</strong> un auditor independiente evalúa los controles. Puede hacerse como <em>STAR Certification</em> (junto con ISO/IEC 27001) o como <em>STAR Attestation</em> (junto con SOC 2).</li>
</ul>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Dar visibilidad pública y comparable de los controles de un proveedor cloud.</li>
  <li>Responder de forma estandarizada a los cuestionarios de seguridad de los clientes.</li>
  <li>Aprovechar auditorías existentes (27001 o SOC 2) para obtener un reconocimiento adicional específico de nube.</li>
</ul>

<h2>Cómo conseguirlo</h2>
<ol>
  <li>Descargar la versión vigente de la CCM y su cuestionario de la web de la CSA.</li>
  <li>Completar la autoevaluación y enviarla al registro STAR (Nivel 1).</li>
  <li>Para el Nivel 2, incluir la CCM en el alcance de la auditoría ISO/IEC 27001 o SOC 2 con un auditor autorizado por la CSA.</li>
</ol>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://cloudsecurityalliance.org/star">Cloud Security Alliance · STAR</a></li>
  </ul>
</div>`
    }
  ]
});
