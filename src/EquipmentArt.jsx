import { worldArtFrame } from './game/worldEquipmentData.js';
// 생성 원본 한 장을 격자로 표시한다. 가방·거래·강화에서 같은 그림 좌표를 쓴다.
export default function EquipmentArt({ src, className = '', ...props }) {
  const frame = worldArtFrame(src);
  if (!frame) return <img src={src} className={className} alt="" {...props} />;
  const {atlas,columns,rows,cell}=frame;
  return <span className={`equipment-art ${className}`} aria-hidden="true"><img src={atlas} alt="" draggable={false}
    style={{ width: `${columns * 100}%`, height: `${rows * 100}%`,
      left: `${-(cell % columns) * 100}%`, top: `${-Math.floor(cell / columns) * 100}%` }} /></span>;
}
