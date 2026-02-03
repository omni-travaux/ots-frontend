import { useEffect } from 'react'

interface SeoProps {
  title: string
}

const Seo = ({ title }: SeoProps) => {
  useEffect(() => {
    document.title = `Omni - ${title}`
  }, [])

  return <></>
}

export default Seo
