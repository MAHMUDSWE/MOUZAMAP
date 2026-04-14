import { Popup } from 'react-leaflet';
import type { Feature, Polygon } from 'geojson';
import {
  formatArea,
  decimalToBigha,
  decimalToAcre,
} from '../utils/areaConversion';

interface DagPopupProps {
  feature: Feature<Polygon>;
  position: [number, number];
  onClose: () => void;
}

export function DagPopup({ feature, position, onClose }: DagPopupProps) {
  const props = feature.properties;
  if (!props) return null;

  const decimal = props.area_decimal;
  const sqft = props.area_sqft;
  const bigha = decimalToBigha(decimal);
  const acre = decimalToAcre(decimal);

  return (
    <Popup position={position} onClose={onClose}>
      <div className="dag-popup">
        <h3>Dag #{props.dag_no}</h3>
        <p className="dag-popup-mouza">{props.mouza}</p>
        <div className="dag-popup-grid">
          <div className="dag-popup-item">
            <span className="dag-popup-label">Decimal</span>
            <span className="dag-popup-value">{formatArea(decimal)}</span>
          </div>
          <div className="dag-popup-item">
            <span className="dag-popup-label">Sq. Ft.</span>
            <span className="dag-popup-value">{formatArea(sqft, 0)}</span>
          </div>
          <div className="dag-popup-item">
            <span className="dag-popup-label">Bigha</span>
            <span className="dag-popup-value">{formatArea(bigha, 3)}</span>
          </div>
          <div className="dag-popup-item">
            <span className="dag-popup-label">Acre</span>
            <span className="dag-popup-value">{formatArea(acre, 4)}</span>
          </div>
        </div>
      </div>
    </Popup>
  );
}
