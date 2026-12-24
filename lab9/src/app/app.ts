import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Sensor } from './sensor';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  sensors: Sensor[] = [
    { id: 1, name: 'Сенсор Центр', district: 'Галицький', noiseLevel: 72, status: 'active' },
    { id: 2, name: 'Сенсор Сихів', district: 'Сихівський', noiseLevel: 58, status: 'active' },
    { id: 3, name: 'Сенсор Левандівка', district: 'Залізничний', noiseLevel: 45, status: 'inactive' }
  ];

  districts = ['Галицький', 'Франківський', 'Шевченківський', 'Сихівський', 'Личаківський', 'Залізничний'];
  selectedDistrict = 'all';
  criticalOnly = false;
  orderChecked = false;
  newName = '';
  newDistrict = '';
  newNoiseLevel: number | null = null;
  private nextId = 4;

  getNoiseCategory(level: number) {
    return level > 70 ? 'critical' : level > 55 ? 'warning' : 'normal';
  }

  get filteredSensors() {
    return this.sensors.filter(sensor =>
      (this.selectedDistrict === 'all' || sensor.district === this.selectedDistrict) &&
      (!this.criticalOnly || this.getNoiseCategory(sensor.noiseLevel) === 'critical')
    );
  }

  get activeSensors() {
    return this.sensors.filter(sensor => sensor.status === 'active');
  }

  get averageNoise() {
    const active = this.activeSensors;
    if (!active.length) return '—';
    const sum = active.reduce((total, sensor) => total + sensor.noiseLevel, 0);
    return (sum / active.length).toLocaleString('uk-UA', { maximumFractionDigits: 1 }) + ' дБ';
  }

  get criticalSensors() {
    return this.activeSensors.filter(sensor => this.getNoiseCategory(sensor.noiseLevel) === 'critical');
  }

  resetFilters() {
    this.selectedDistrict = 'all';
    this.criticalOnly = false;
  }

  addSensor() {
    const name = this.newName.trim();
    const district = this.newDistrict.trim();
    const noiseLevel = this.newNoiseLevel;

    if (!name || !district || noiseLevel === null || noiseLevel < 0 || !Number.isFinite(noiseLevel)) {
      return;
    }

    this.sensors.push({ id: this.nextId++, name, district, noiseLevel, status: 'active' });
    if (!this.filteredSensors.some(sensor => sensor.id === this.nextId - 1)) {
      this.resetFilters();
    }
    this.newName = '';
    this.newDistrict = '';
    this.newNoiseLevel = null;
  }

  toggleStatus(id: number) {
    const sensor = this.sensors.find(item => item.id === id);
    if (sensor) {
      sensor.status = sensor.status === 'active' ? 'inactive' : 'active';
    }
  }

  deleteSensor(id: number) {
    this.sensors = this.sensors.filter(sensor => sensor.id !== id);
  }
}
