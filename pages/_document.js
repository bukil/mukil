import { ColorModeScript } from '@chakra-ui/react'
import NextDocument, { Html, Head, Main, NextScript } from 'next/document'

export default class Document extends NextDocument {
  render() {
    const isHome = this.props.__NEXT_DATA__.page === '/'
    return (
      <Html lang="en">
        <Head>
          {isHome && (
            <link rel="preload" href="/fonts/Ogg-Roman.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
          )}
        </Head>
        <body>
          <ColorModeScript initialColorMode="light" />
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}
