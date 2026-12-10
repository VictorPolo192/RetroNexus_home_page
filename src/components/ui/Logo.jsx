/* Logotipo: cartucho pixel con las iniciales RN */
export default function Logo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#6a55ff" d="M2 1h12v14H2z" />
      <path fill="#3b2a9e" d="M2 1h12v2H2z" />
      <path fill="#8b7bff" d="M4 2h1v1H4zm2 0h1v1H6zm2 0h1v1H8zm2 0h1v1h-1z" />
      <path fill="#0c0a1a" d="M4 5h8v7H4z" />
      <path fill="#4ee39a" d="M5 6h2v1H5zm0 1h1v4H5zm2 0h1v1H7zm-1 1h1v1H6zm1 1h1v2H7z" />
      <path fill="#ffcc33" d="M9 6h1v5H9zm1 1h1v1h-1zm1 1h1v3h-1z" />
    </svg>
  );
}
