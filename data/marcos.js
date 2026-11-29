/* jotahsec · Sección "Marcos de referencia"
   Contenido original de jotahsec bajo licencia CC BY 4.0 (ver LICENSE-CONTENT.md).
   Los nombres de marcos y organizaciones pertenecen a sus titulares y se usan solo para identificarlos.

   Para marcar una tarjeta como privada, cambia `privado: false` por `privado: true`. */
(window.JOTAHSEC_SECCIONES = window.JOTAHSEC_SECCIONES || []).push({
  id: 'marcos',
  titulo: 'Marcos de referencia',
  descripcion: 'Guías, catálogos y modelos abiertos que ayudan a diseñar, priorizar y evaluar la seguridad.',
  items: [

    /* ------------------------------------------------------------------ */
    {
      id: 'owasp',
      titulo: 'OWASP',
      subtitulo: 'Top 10 · LLM · API · ASVS · SAMM',
      icono: 'appsec',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>OWASP (Open Worldwide Application Security Project) es una <strong>fundación sin fines de lucro</strong> y una comunidad global que produce recursos abiertos y gratuitos sobre seguridad de software: listas de riesgos, estándares de verificación, guías de pruebas y herramientas. No es una norma única, sino un conjunto de proyectos mantenidos por voluntarios.</p>

<h2>Proyectos más usados</h2>
<div class="table-wrap">
<table>
  <thead><tr><th>Proyecto</th><th>Para qué se usa</th></tr></thead>
  <tbody>
    <tr><td><strong>Top 10</strong></td><td>Concientizar sobre los riesgos más críticos en aplicaciones web. Es un documento de sensibilización, no una lista de verificación completa.</td></tr>
    <tr><td><strong>Top 10 para aplicaciones LLM</strong></td><td>Riesgos propios de aplicaciones con modelos de lenguaje, como inyección de prompts, fuga de información sensible o agencia excesiva.</td></tr>
    <tr><td><strong>API Security Top 10</strong></td><td>Riesgos específicos de APIs, como autorización rota a nivel de objeto o consumo de recursos sin límites.</td></tr>
    <tr><td><strong>ASVS</strong></td><td>Estándar de verificación de seguridad de aplicaciones: requisitos concretos y comprobables organizados por niveles.</td></tr>
    <tr><td><strong>WSTG</strong></td><td>Guía de pruebas de seguridad web, útil para pentesters y equipos de QA.</td></tr>
    <tr><td><strong>SAMM</strong></td><td>Modelo de madurez para medir y mejorar el programa de seguridad del desarrollo de software.</td></tr>
    <tr><td><strong>Cheat Sheet Series</strong></td><td>Guías breves y prácticas sobre temas concretos: autenticación, gestión de sesiones, validación de entradas y más.</td></tr>
  </tbody>
</table>
</div>
<p>La comunidad también mantiene iniciativas sobre seguridad de agentes de IA y del ecosistema MCP (Model Context Protocol), que evolucionan con rapidez; conviene revisar su estado en el sitio oficial.</p>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Dar un <strong>lenguaje común</strong> a desarrolladores, auditores y equipos de seguridad.</li>
  <li>Definir requisitos de seguridad en proyectos de software (con ASVS) y criterios de aceptación medibles.</li>
  <li>Formar a los equipos de desarrollo y orientar las pruebas de seguridad.</li>
</ul>

<h2>Cómo adoptarlo</h2>
<p>OWASP <strong>no emite certificaciones</strong> para organizaciones ni productos. Se adopta incorporando sus recursos al ciclo de desarrollo:</p>
<ol>
  <li>Usar el Top 10 como base de capacitación para el equipo.</li>
  <li>Elegir un nivel de ASVS acorde al riesgo de la aplicación y convertir sus requisitos en historias o criterios de aceptación.</li>
  <li>Planificar las pruebas con la WSTG y medir la madurez del programa con SAMM.</li>
</ol>
<div class="callout">Si un proveedor dice estar “certificado OWASP”, lo correcto es preguntar qué evaluó exactamente: normalmente significa que fue probado frente al Top 10 o al ASVS por un tercero.</div>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://owasp.org/">OWASP Foundation</a></li>
    <li><a href="https://owasp.org/projects/">OWASP · listado de proyectos</a></li>
    <li><a href="https://genai.owasp.org/">OWASP · proyecto de seguridad de IA generativa</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'mitre-atlas',
      titulo: 'MITRE ATLAS',
      subtitulo: 'Amenazas y técnicas de ataque a la IA',
      icono: 'aiThreat',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>ATLAS (Adversarial Threat Landscape for Artificial-Intelligence Systems) es una <strong>base de conocimiento abierta sobre tácticas y técnicas que usan los atacantes contra sistemas de inteligencia artificial</strong>. La mantiene MITRE, organización sin fines de lucro, y sigue el mismo modelo que MITRE ATT&amp;CK, pero enfocado en modelos de machine learning y aplicaciones de IA.</p>

<h2>¿Qué contiene?</h2>
<ul>
  <li><strong>Tácticas:</strong> el “por qué” de cada paso del atacante, desde el reconocimiento hasta el impacto.</li>
  <li><strong>Técnicas:</strong> el “cómo”, por ejemplo envenenamiento de datos de entrenamiento, evasión del modelo, inyección de prompts o extracción del modelo.</li>
  <li><strong>Mitigaciones</strong> recomendadas para cada técnica.</li>
  <li><strong>Casos de estudio</strong> basados en incidentes reales y en ejercicios de red team.</li>
</ul>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Hacer <strong>modelado de amenazas</strong> de productos que usan IA.</li>
  <li>Planificar ejercicios de red team contra modelos y aplicaciones con LLM.</li>
  <li>Explicar riesgos de IA con un vocabulario común entre equipos de datos y de seguridad.</li>
  <li>Mapear controles defensivos a técnicas concretas y detectar huecos.</li>
</ul>

<h2>Cómo adoptarlo</h2>
<p>Es de libre acceso y <strong>no existe una certificación ATLAS</strong>. Una forma práctica de usarlo:</p>
<ol>
  <li>Inventariar los sistemas de IA y sus componentes: datos, modelos, APIs, agentes y herramientas conectadas.</li>
  <li>Recorrer la matriz e identificar qué técnicas son viables contra cada componente.</li>
  <li>Priorizar por impacto y probabilidad, y asignar mitigaciones.</li>
  <li>Validar con pruebas adversarias y repetir cuando cambie el sistema.</li>
</ol>

<h2>Relación con otros marcos</h2>
<p>ATLAS cubre el lado técnico del ataque; el <strong>NIST AI RMF</strong> y la norma <strong>ISO/IEC 42001</strong> cubren la gobernanza y gestión del riesgo, y el <strong>OWASP Top 10 para LLM</strong> ofrece una vista resumida de los riesgos más comunes en aplicaciones.</p>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://atlas.mitre.org/">MITRE ATLAS</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'mitre-attack',
      titulo: 'MITRE ATT&CK',
      subtitulo: 'Tácticas y técnicas de adversarios',
      icono: 'matrix',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>ATT&amp;CK (Adversarial Tactics, Techniques, and Common Knowledge) es una <strong>base de conocimiento global y abierta sobre el comportamiento de los atacantes</strong>, construida a partir de observaciones reales. Se presenta como matrices de tácticas y técnicas para entornos empresariales (Windows, Linux, macOS, nube, redes), móviles y sistemas de control industrial.</p>

<h2>Conceptos clave</h2>
<ul>
  <li><strong>Tácticas:</strong> el objetivo del atacante en cada fase, como acceso inicial, persistencia, escalada de privilegios o exfiltración.</li>
  <li><strong>Técnicas y subtécnicas:</strong> la forma concreta de lograr cada objetivo.</li>
  <li><strong>Grupos y software:</strong> qué técnicas se han observado en actores de amenaza y herramientas conocidos.</li>
  <li><strong>Detecciones y mitigaciones</strong> asociadas a cada técnica.</li>
</ul>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Medir la <strong>cobertura de detección</strong> de un SOC frente a técnicas reales.</li>
  <li>Diseñar ejercicios de red team y purple team realistas.</li>
  <li>Enriquecer la inteligencia de amenazas con un vocabulario estándar.</li>
  <li>Priorizar inversiones de seguridad según las técnicas más usadas contra el sector.</li>
</ul>

<h2>Cómo adoptarlo</h2>
<p>Es gratuito y no tiene certificación organizacional. Se publican nuevas versiones del contenido periódicamente. Un primer paso habitual es marcar, en una matriz, qué técnicas puede detectar o bloquear hoy la organización y usar el resultado como mapa de mejora.</p>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://attack.mitre.org/">MITRE ATT&amp;CK</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'nist',
      titulo: 'NIST',
      subtitulo: 'CSF 2.0 · SP 800-53 · AI RMF · AI 600-1',
      icono: 'standards',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>El NIST (National Institute of Standards and Technology) es una agencia del Departamento de Comercio de EE. UU. que publica guías y estándares de ciberseguridad de acceso gratuito. Aunque muchas son obligatorias solo para el gobierno federal estadounidense y sus contratistas, se usan como <strong>referencia en todo el mundo</strong>.</p>

<h2>Publicaciones principales</h2>
<div class="table-wrap">
<table>
  <thead><tr><th>Publicación</th><th>Para qué se usa</th></tr></thead>
  <tbody>
    <tr><td><strong>Cybersecurity Framework (CSF) 2.0</strong></td><td>Marco de alto nivel para gestionar el riesgo de ciberseguridad. Se organiza en seis funciones: Gobernar, Identificar, Proteger, Detectar, Responder y Recuperar.</td></tr>
    <tr><td><strong>SP 800-53</strong></td><td>Catálogo extenso de controles de seguridad y privacidad para sistemas de información.</td></tr>
    <tr><td><strong>SP 800-171</strong></td><td>Requisitos para proteger información controlada no clasificada en sistemas de terceros.</td></tr>
    <tr><td><strong>SP 800-218 (SSDF)</strong></td><td>Prácticas para un desarrollo de software seguro.</td></tr>
    <tr><td><strong>AI RMF 1.0</strong></td><td>Marco de gestión de riesgos de IA, organizado en cuatro funciones: Gobernar, Mapear, Medir y Gestionar.</td></tr>
    <tr><td><strong>NIST AI 600-1</strong></td><td>Perfil del AI RMF para IA generativa, con riesgos específicos y acciones sugeridas.</td></tr>
    <tr><td><strong>Overlays de controles para IA (COSAiS)</strong></td><td>Iniciativa para adaptar los controles de SP 800-53 a sistemas de IA. Conviene revisar su estado en el sitio oficial.</td></tr>
  </tbody>
</table>
</div>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Dar estructura a un programa de seguridad y comunicarlo a la dirección (CSF).</li>
  <li>Seleccionar controles detallados y comprobables (SP 800-53).</li>
  <li>Gestionar los riesgos de la IA de forma sistemática (AI RMF y sus perfiles).</li>
</ul>

<h2>Cómo adoptarlo</h2>
<p><strong>No existe una “certificación NIST”</strong> emitida por el propio NIST. Las organizaciones declaran alineamiento o se evalúan con terceros. Algunos programas sí exigen evaluaciones formales basadas en publicaciones del NIST, como FedRAMP (basado en SP 800-53) o CMMC (basado en SP 800-171) en el ámbito gubernamental estadounidense.</p>
<ol>
  <li>Construir un <strong>perfil actual</strong> con el CSF: dónde está hoy la organización.</li>
  <li>Definir un <strong>perfil objetivo</strong> según el riesgo y los requisitos del negocio.</li>
  <li>Analizar la brecha y planificar acciones, usando SP 800-53 u otros catálogos para el detalle.</li>
</ol>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.nist.gov/cyberframework">NIST · Cybersecurity Framework</a></li>
    <li><a href="https://csrc.nist.gov/">NIST · Computer Security Resource Center</a></li>
    <li><a href="https://www.nist.gov/itl/ai-risk-management-framework">NIST · AI Risk Management Framework</a></li>
  </ul>
</div>`
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'cis-controls',
      titulo: 'CIS Controls',
      subtitulo: 'Controles de seguridad priorizados',
      icono: 'checklist',
      privado: false,
      actualizado: 'noviembre 2026',
      contenido: `
<h2>¿Qué es?</h2>
<p>Los CIS Critical Security Controls son un conjunto <strong>priorizado</strong> de acciones defensivas publicado por el Center for Internet Security, organización sin fines de lucro. La versión 8 agrupa las salvaguardas en <strong>18 controles</strong>, desde el inventario de activos hasta las pruebas de penetración.</p>

<h2>Grupos de implementación</h2>
<ul>
  <li><strong>IG1:</strong> “higiene cibernética básica”, el mínimo recomendado para cualquier organización.</li>
  <li><strong>IG2:</strong> añade salvaguardas para organizaciones con más complejidad o datos sensibles.</li>
  <li><strong>IG3:</strong> el conjunto completo, pensado para entidades que enfrentan atacantes sofisticados.</li>
</ul>

<h2>¿Para qué sirve?</h2>
<ul>
  <li>Saber <strong>por dónde empezar</strong> cuando los recursos son limitados.</li>
  <li>Traducir marcos de alto nivel, como el NIST CSF o ISO/IEC 27001, en tareas técnicas concretas.</li>
  <li>Medir el avance de forma sencilla, salvaguarda por salvaguarda.</li>
</ul>

<h2>Cómo adoptarlo</h2>
<p>Los controles se descargan gratis desde el sitio del CIS, previo registro. No hay una certificación organizacional; se usan como guía y para autoevaluaciones. Una ruta habitual es cumplir IG1 por completo antes de avanzar a IG2. Para configurar sistemas concretos, el CIS publica además los <strong>CIS Benchmarks</strong>, guías de endurecimiento por producto.</p>

<div class="sources">
  <h2>Fuentes oficiales</h2>
  <ul>
    <li><a href="https://www.cisecurity.org/controls">CIS · Critical Security Controls</a></li>
  </ul>
</div>`
    }
  ]
});
