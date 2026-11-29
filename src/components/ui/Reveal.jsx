import { useReveal } from '../../hooks/useReveal';

/** <Reveal as="div" d={1}> fades content up when scrolled into view. */
export default function Reveal({ as: Tag = 'div', d = 0, className = '', children, ...rest }) {
  const ref = useReveal();
  return <Tag ref={ref} className={`rv${d ? ` d${d}` : ''} ${className}`} {...rest}>{children}</Tag>;
}
