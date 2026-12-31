---
title: "Cómo probamos las herramientas de Umasapa Labs"
description: "Casos reproducibles para comprobar conversiones, formatos y certificados públicos en el navegador."
published: 2026-12-31
tags: ["Umasapa Labs", "Pruebas"]
category: "Desarrollo de software"
cover: default
---

Puedes ejecutar estos casos en [Umasapa Labs](/tecnologia/labs/).

## Conversiones con resultados conocidos

En [Base64](/tecnologia/labs/base64/), el texto `hola` se codifica como `aG9sYQ==`. Al decodificarlo se debe recuperar el texto original. También probamos tildes, emojis y entradas con relleno inválido.

En [Unix Timestamp](/tecnologia/labs/timestamp/), `1767225600` segundos corresponde al 1 de enero de 2026 a las 00:00 UTC. En Lima todavía es el 31 de diciembre de 2025 a las 19:00. La diferencia es de cinco horas.

## Datos que requieren cuidado

El [formateador JSON](/tecnologia/labs/json/) conserva el texto del número `9007199254740993` aunque JavaScript no pueda representarlo exactamente como un entero de tipo `Number`. Al pasar a [YAML](/tecnologia/labs/json-yaml/), la herramienta rechaza números fuera del rango seguro y avisa de claves duplicadas para evitar una conversión con pérdida.

Al exportar [CSV](/tecnologia/labs/csv-json/) para abrirlo en una hoja de cálculo, activa la protección de fórmulas para tratar como texto las celdas que podrían interpretarse como expresiones.

## Redes y contraste

La [calculadora de subredes](/tecnologia/labs/subnet/) devuelve 254 hosts utilizables para `192.0.2.0/24`. También verificamos `/31` para enlaces punto a punto y `/32` para una sola dirección.

En el [conversor de colores](/tecnologia/labs/colores/), el negro `#000000` sobre blanco `#ffffff` tiene una relación de contraste de 21:1.

## Certificados públicos de prueba

El [visor X.509](/tecnologia/labs/x509/) incluye un certificado ficticio. Para contrastar su emisor, número de serie, fechas y huella con OpenSSL, descarga primero el PEM desde [PEM/DER](/tecnologia/labs/pem-der/).

```sh
openssl x509 -in certificado.pem -noout -subject -issuer -serial -dates -fingerprint -sha256
```

El [visor de cadena](/tecnologia/labs/certificate-chain/) puede verificar firmas entre los certificados cargados. La decisión de confiar en una cadena depende de las anclas y la política de confianza de quien la usa.
