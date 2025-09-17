import { Component, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';
import { MatDialogRef } from '@angular/material/dialog';
import 'leaflet/dist/leaflet.css';

const iconRetinaUrl = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png';
const iconUrl = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png';
const shadowUrl = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

@Component({
  selector: 'app-map-dialog',
  template: `<div id="mapDialog" style="height: 100%; width: 100%; border-radius:8px;"></div>`,
  standalone: true
})
export class MapDialogComponent implements AfterViewInit {
  private map!: L.Map;
  private marker!: L.Marker;

  constructor(private dialogRef: MatDialogRef<MapDialogComponent>) { }

  ngAfterViewInit(): void {
    this.map = L.map('mapDialog', {
      center: [31.5, 34.47], // Gaza default
      zoom: 13
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;

      if (this.marker) {
        this.marker.setLatLng([lat, lng]);
      } else {
        this.marker = L.marker([lat, lng]).addTo(this.map);
      }

      this.dialogRef.close({ lat, lng });
    });
  }
}
