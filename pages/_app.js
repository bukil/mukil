import 'lenis/dist/lenis.css'
import '../styles/local-fonts.css'
import Layout from '../components/layouts/main'
import Fonts from '../components/fonts'
import Chakra from '../components/chakra'

export default function Website({ Component, pageProps, router }) {
  return (
    <Chakra>
      <Fonts />
      <Layout router={router}>
        <Component key={router.route} {...pageProps} />
      </Layout>
    </Chakra>
  )
}
