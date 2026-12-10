// Forma común del contenido: es.ts y en.ts se comprueban contra este tipo.
// Todo texto visible (y alt, aria-label, avisos y textos que crea el JS) vive aquí, por idioma.
// Marcado mínimo en los textos: *palabra* se convierte en <em>palabra</em> (ver plantillas/util.ts).

export type Idioma = 'es' | 'en'

export type IdDisco =
  | 'calidad' | 'preoperacionales' | 'expedientes' | 'migracion' | 'mcp' | 'tacano' | 'asistente'
  | 'willys' | 'pulso' | 'scoutbrief' | 'roast' | 'hive' | 'verifichain' | 'x402'

export interface Enlace {
  texto: string
  url: string
}

/** Cifra destacada (con degradado) más el texto que la sigue. */
export interface Cifra {
  cifra: string
  texto: string
}

export interface Caso {
  etiqueta: string
  problema: string
  construi: string
  resultado: Cifra
  /** Id del disco al que lleva "Ver caso". */
  disco: IdDisco
}

/** Textos dibujados dentro de las portadas SVG (los nombres propios y el sello "nicOS Records" no se traducen). */
export interface TextosPortadas {
  calidad: { titulo1: string; titulo2: string; sub: string; modulos: [string, string, string, string, string, string] }
  preoperacionales: { hoja: string; titulo: string; sub: string }
  expedientes: { titulo: string; subtitulo: string; sub: string }
  migracion: { titulo: string }
  mcp: { cajones: [string, string, string, string, string, string]; ficha: string; sub: string }
  asistente: { subtitulos: string; titulo: string; sub: string; pregunta: string }
  willys: { sub: string; foto: string }
  pulso: { lineas: [string, string, string, string, string]; foto: string; sub: string }
  scoutbrief: { sub: string; sello: string; cadaPago: string; foto: string; items: [string, string, string] }
  roast: { sub: string; foto: string }
  hive: { sub: string; foto: string }
  verifichain: { acero: string; concreto: string; veredicto: string; vision: string }
}

export interface Disco {
  id: IdDisco
  titulo: string
  /** Descripción de la portada para lectores de pantalla. */
  idea: string
  pistas: string[]
  hit: string
  creditos: string[]
  enlaces: Enlace[]
}

export interface Contenido {
  lang: Idioma
  /** Datos de contacto (iguales en los dos idiomas). */
  autor: { nombre: string; email: string; linkedin: string; github: string }
  meta: {
    titulo: string
    descripcion: string
    /** Carpeta de la página respecto a la raíz del sitio: '' (inglés) o 'es/' (español). */
    ruta: string
    ogLocale: string
    ogLocaleAlterno: string
    puesto: string
  }
  ui: {
    saltar: string
    marcaAria: string
    utcTitulo: string
    navAria: string
    nav: { inicio: string; trabajo: string; web3: string; logros: string; ia: string; proyectos: string; sobreMi: string; contacto: string }
    menu: string
    menuUbicacion: string
    idiomaAria: string
    pestana: string
    /** Fecha o separador numérico del idioma (para el contador y toLocaleString). */
    localeNumeros: string
    noDiscos: string
    noNicos: string
  }
  palabras: { papel: string; sistema: string; trabajo: string; web3: string; discos: string; nico: string }
  inicio: {
    sobre: string
    nombre: string
    /** Con *papel* en cursiva. */
    frase: string
    lugar: [string, string, string]
    credsAria: string
    creds: { texto: string; href: string }[]
    cv: { boton: string; ingles: string; espanol: string }
    escribeme: string
    contador: { valor: number; texto: string }
    pista: string
    retratoAlt: string
  }
  trabajo: {
    sobre: string
    titulo: string
    lead: string
    fichas: { texto: string; x: string; y: string; vel: string; estado?: 'ok' | 'av' }[]
    comparar: {
      etiquetaPapel: string
      etiquetaSistema: string
      aria: string
      valorSistema: string
      valorPapel: string
      valorPorcentaje: string
      titulo: string
      parrafos: [string, string]
      nota: string
    }
    banda: { titulo: string; datos: [Cifra, Cifra, Cifra] }
    digitaliza: {
      cifra: string
      titulo: string
      texto: string
      firmado: string
      archivado: string
      filas: { codigo: string; texto: string; estado: 'firmado' | 'archivado' }[]
    }
    casosEtiquetas: { problema: string; construi: string; resultado: string; verCaso: string }
    casos: [Caso, Caso, Caso]
  }
  web3: {
    sobre: string
    titulo: string
    principio: string
    texto: string
    pasosAria: string
    pasos: { id: 'gossip' | 'voto' | 'consenso'; titulo: string; texto: string; etiqueta: string }[]
    eventosEnOrden: string
    mas: { aria: string; proyectos: { nombre: string; texto: string }[] }
    logros: {
      /** Cabecera de la sección Logros. */
      cab: { sobre: string; titulo: string; lead: string }
      ctf: { titulo: string; texto: string; verMarcador: string; evento: string; pie: string; alt: string }
      hive: { titulo: string; texto: string }
      embajador: { titulo: string; texto: string }
      ponente: { titulo: string; texto: string }
    }
    visor: { aria: string; cerrar: string }
  }
  /** Sección de IA: los tres proyectos de IA salen de discografia.discos (los de PORTADAS con lado 'B'). */
  ia: { sobre: string; titulo: string; lead: string }
  discografia: {
    sello: string
    titulo: string
    lead: string
    leadMouse: string
    leadToque: string
    lados: { A: { titulo: string; sub: string; etiqueta: string }; S: { titulo: string; sub: string; etiqueta: string } }
    portadaDe: string
    girar: string
    volver: string
    creditos: string
    pestana: string
    verEnlaces: { demo: string; repositorio: string; devfolio: string }
    portadas: TextosPortadas
    discos: Disco[]
  }
  sobreMi: {
    sobre: string
    titulo: string
    intro: string
    polaroides: { pie: string; alt: string }[]
    ensenanza: { etiqueta: string; cifra: string; cifraTexto: string; texto: string }
    comunidad: { etiqueta: string; rol: string; fechas: string; lista: { cifra: string; texto: string }[] }
    idiomas: { etiqueta: string; items: { nombre: string; nivel: number; enCurso: boolean; etiqueta: string; aria: string }[] }
    trayectoria: { etiqueta: string; hitos: { anio: string; texto: string; siguiente?: boolean }[] }
  }
  cierre: {
    sobre: string
    titulo: string
    lead: string
    asunto: string
    escribeme: string
    nicos: string
    pie: string
    pieAtajo: string
  }
  /** Textos que dibujan los lienzos 2D (la app del formulario, la pantalla del portátil). */
  lienzo: {
    appTitulo: string
    vehiculo: string
    sincronizado: string
    sinConexion: string
    haceMin: string
    seEnvia: string
    vehiculoEquipo: string
    placa: string
    fecha: string
    fechaValor: string
    kilometraje: string
    kilometrajeValor: string
    inspector: string
    inspeccion: string
    novedad: string
    filas: [string, string, string, string, string, string, string, string, string, string, string, string]
    presionAjustada: string
    aprobado: string
    revisionSst: string
    firmaInspector: string
    enviados: string
    enCola: string
    funcionaSinInternet: string
    pantallaTitulo: string
    pantallaSub: string
    enLinea: string
    menu: [string, string, string, string, string, string]
    hoy: string
    datos: [string, string, string]
    ultimos7: string
    registros: [string, string, string]
    nicosListo: string
    marcaHashgraph: string
  }
  nicos: {
    bienvenida: string
    escribe: string
    entradaAria: string
    cerrar: string
    toca: string
    volver: string
    escritorioAria: string
    ventanas: { leeme: string; proyectos: string; terminal: string; correo: string; cv: string }
    arranque: { lineas: string[]; saltar: string; saltarToque: string }
    verEnPagina: string
    copiar: string
    copiado: string
    copiarFallo: string
    correoEtiqueta: string
    demo: string
    repositorio: string
    pestana: string
    ensenanzaTitulo: string
    sistemasTitulo: string
    proyectosTitulo: string
    cvPropio: string
    cvOtro: string
    contactoTexto: string
    bio: { eyebrow: string; frase: string; ubicacion: string; cifras: Cifra[] }
    comandos: {
      ayuda: string
      ayudaPie: string
      descripciones: Record<
        'ayuda' | 'whoami' | 'proyectos' | 'cv' | 'tacano' | 'hedera' | 'contacto' | 'ls' | 'abrir' | 'idioma' | 'limpiar' | 'salir',
        string
      >
      whoami: string
      proyectosSistemas: string
      proyectosPropios: string
      cv: string
      tacano: string
      hedera: string
      contacto: string
      desconocido: string
      abrirUso: string
      /** {n} = nombre de la ventana. */
      abriendo: string
      abrirNoExiste: string
      idioma: string
      salir: string
      sudo: string
      sudoOtro: string
      cafe: string[]
    }
  }
}
