import React, { useState, useEffect } from 'react';
import { 
  Bluetooth, 
  Watch, 
  Radio, 
  Battery, 
  Activity, 
  Thermometer, 
  Zap, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  X, 
  Sliders, 
  Heart,
  Droplets,
  Cpu
} from 'lucide-react';
import { hudAudio } from '../utils/audioHud';
import { TelemetryState } from '../types';

interface SensorDevice {
  id: string;
  name: string;
  model: string;
  type: 'smartwatch' | 'ring' | 'tactical' | 'strap';
  protocol: string;
  status: 'connected' | 'paired' | 'disconnected' | 'pairing';
  battery: number;
  rssi: number;
  sensors: string[];
  lastPing: string;
}

interface SensorPairingDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  telemetry: TelemetryState;
  onSyncBiometrics: (heartRate: number, stressIndex: number, adrenaline: number) => void;
}

export const SensorPairingDrawer: React.FC<SensorPairingDrawerProps> = ({
  isOpen,
  onClose,
  telemetry,
  onSyncBiometrics,
}) => {
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [packetRate, setPacketRate] = useState<number>(25); // Hz
  const [liveGSR, setLiveGSR] = useState<number>(4.8); // microSiemens
  const [liveTemp, setLiveTemp] = useState<number>(36.7); // Celsius
  const [liveSpO2, setLiveSpO2] = useState<number>(98.5); // %
  const [liveHRV, setLiveHRV] = useState<number>(64); // ms

  const [devices, setDevices] = useState<SensorDevice[]>([
    {
      id: 'dev-apple-watch',
      name: 'Apple Watch Ultra 2',
      model: 'Titanium 49mm Cellular',
      type: 'smartwatch',
      protocol: 'BLE 5.3 L1/L5',
      status: 'connected',
      battery: 88,
      rssi: -44,
      sensors: ['Optical PPG', 'Electrical ECG', 'Wrist Temp', 'V02 Max'],
      lastPing: '2ms ago',
    },
    {
      id: 'dev-oura-ring',
      name: 'Oura Ring Gen 3',
      model: 'Horizon Stealth Size 11',
      type: 'ring',
      protocol: 'BLE Smart Low Latency',
      status: 'connected',
      battery: 74,
      rssi: -52,
      sensors: ['Infrared PPG', 'NTC Temp', '3D Accelerometer', 'HRV rMSSD'],
      lastPing: '4ms ago',
    },
    {
      id: 'dev-garmin-tactix',
      name: 'Garmin Tactix 7 Pro',
      model: 'Solar Ballistics AMOLED',
      type: 'tactical',
      protocol: 'ANT+ / BLE Ultra',
      status: 'paired',
      battery: 95,
      rssi: -48,
      sensors: ['Pulse Ox SpO2', 'Baro Altimeter', 'Respiration Net'],
      lastPing: '12ms ago',
    },
    {
      id: 'dev-whoop-strap',
      name: 'Whoop 4.0 Strap',
      model: 'SuperKnit Onyx',
      type: 'strap',
      protocol: 'BLE 5.0 Continuous',
      status: 'disconnected',
      battery: 62,
      rssi: -68,
      sensors: ['5-LED PPG', 'Galvanic Skin Response (GSR)', 'Skin Temp'],
      lastPing: 'Idle',
    },
  ]);

  // Live telemetry pulse fluctuation
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setLiveGSR((prev) => +(prev + (Math.random() * 0.1 - 0.05)).toFixed(2));
      setLiveTemp((prev) => +(prev + (Math.random() * 0.04 - 0.02)).toFixed(1));
      setLiveSpO2((prev) => Math.min(100, Math.max(97, +(prev + (Math.random() * 0.2 - 0.1)).toFixed(1))));
      setLiveHRV((prev) => Math.round(prev + (Math.random() * 4 - 2)));
    }, 400);
    return () => clearInterval(interval);
  }, [isOpen]);

  const handleScanDevices = () => {
    hudAudio.playVoiceActivation();
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      hudAudio.playBlip(950, 0.08);
    }, 2000);
  };

  const handleToggleConnect = (id: string) => {
    hudAudio.playFuturisticClick();
    setDevices((prev) =>
      prev.map((dev) => {
        if (dev.id === id) {
          const nextStatus = dev.status === 'connected' ? 'disconnected' : 'connected';
          return { ...dev, status: nextStatus };
        }
        return dev;
      })
    );
  };

  const handleApplyCalibration = () => {
    hudAudio.playBlip(1100, 0.06);
    // Push synced sensor data to global telemetry
    onSyncBiometrics(telemetry.heartRate, telemetry.stressIndex, Math.round(liveGSR * 15));
  };

  if (!isOpen) return null;

  const connectedCount = devices.filter((d) => d.status === 'connected').length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-md transition-opacity">
      {/* Slide-over Drawer Panel */}
      <div className="w-full max-w-xl bg-slate-950 border-l border-cyan-500/30 h-full overflow-y-auto flex flex-col shadow-[0_0_50px_rgba(0,243,255,0.15)] holo-scanline">
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-950/95 backdrop-blur-md z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/50 text-cyan-300">
              <Bluetooth className="w-5 h-5 animate-pulse text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold font-mono uppercase tracking-wider text-slate-100">
                  Wearable Sensor Pairing
                </h2>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                  {connectedCount} LINKED
                </span>
              </div>
              <p className="text-xs font-mono text-slate-400">
                BLE 5.3 / ANT+ Ultra-Low Latency Biometric Mesh
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              hudAudio.playFuturisticClick();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real-time Hardware Telemetry Stream Card */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-900/40">
          <div className="flex items-center justify-between font-mono text-xs mb-3">
            <span className="text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Radio className="w-4 h-4 animate-pulse" />
              Active Transducer Telemetry (Live Stream)
            </span>
            <span className="text-slate-400">{packetRate} Hz • 0.8ms Jitter</span>
          </div>

          {/* 4 Sensor Gauges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="flex items-center justify-between text-slate-400 text-[10px] mb-1">
                <span>OPTICAL PPG</span>
                <Heart className="w-3 h-3 text-rose-400" />
              </div>
              <div className="text-lg font-bold text-rose-300">{telemetry.heartRate} <span className="text-xs font-normal text-slate-500">BPM</span></div>
              <div className="text-[10px] text-emerald-400 mt-0.5">● Signal 99%</div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="flex items-center justify-between text-slate-400 text-[10px] mb-1">
                <span>GSR SWEAT</span>
                <Droplets className="w-3 h-3 text-cyan-400" />
              </div>
              <div className="text-lg font-bold text-cyan-300">{liveGSR} <span className="text-xs font-normal text-slate-500">µS</span></div>
              <div className="text-[10px] text-cyan-400 mt-0.5">Sympathetic</div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="flex items-center justify-between text-slate-400 text-[10px] mb-1">
                <span>WRIST TEMP</span>
                <Thermometer className="w-3 h-3 text-amber-400" />
              </div>
              <div className="text-lg font-bold text-amber-300">{liveTemp}° <span className="text-xs font-normal text-slate-500">C</span></div>
              <div className="text-[10px] text-amber-400 mt-0.5">Nominal +0.1°</div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="flex items-center justify-between text-slate-400 text-[10px] mb-1">
                <span>PULSE OX</span>
                <Activity className="w-3 h-3 text-emerald-400" />
              </div>
              <div className="text-lg font-bold text-emerald-300">{liveSpO2}% <span className="text-xs font-normal text-slate-500">SpO2</span></div>
              <div className="text-[10px] text-emerald-400 mt-0.5">{liveHRV}ms HRV</div>
            </div>
          </div>
        </div>

        {/* BLE Scanning Control Bar */}
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3 border-b border-slate-800">
          <div className="font-mono text-xs">
            <span className="text-slate-300 font-bold block">PAIRED PERIPHERALS</span>
            <span className="text-[11px] text-slate-500">Auto-handshake enabled for known UUIDs</span>
          </div>

          <button
            onClick={handleScanDevices}
            disabled={isScanning}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-900/80 font-mono text-xs transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin text-cyan-400' : ''}`} />
            <span>{isScanning ? 'SCANNING BLE...' : 'RE-SCAN RADAR'}</span>
          </button>
        </div>

        {/* Device List */}
        <div className="p-4 sm:p-5 space-y-3 flex-1">
          {devices.map((dev) => (
            <div
              key={dev.id}
              className={`p-3.5 rounded-xl border transition font-mono ${
                dev.status === 'connected'
                  ? 'bg-slate-900/90 border-cyan-500/40 shadow-sm'
                  : 'bg-slate-950/70 border-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${
                    dev.status === 'connected' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {dev.type === 'smartwatch' ? <Watch className="w-4 h-4" /> : <Cpu className="w-4 h-4" />}
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-100 flex items-center gap-1.5">
                      {dev.name}
                      {dev.status === 'connected' && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </h3>
                    <span className="text-[10px] text-slate-400">{dev.model} • {dev.protocol}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleConnect(dev.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition border ${
                    dev.status === 'connected'
                      ? 'bg-red-950/40 text-red-300 border-red-500/40 hover:bg-red-900/60'
                      : 'bg-cyan-950/80 text-cyan-300 border-cyan-500/50 hover:bg-cyan-900/80'
                  }`}
                >
                  {dev.status === 'connected' ? 'DISCONNECT' : 'PAIR & CONNECT'}
                </button>
              </div>

              {/* Status & Signal info */}
              <div className="grid grid-cols-3 gap-2 text-[11px] pt-2 border-t border-slate-800/80 text-slate-400">
                <div className="flex items-center gap-1">
                  <Battery className="w-3 h-3 text-emerald-400" />
                  <span>BAT: <strong className="text-slate-200">{dev.battery}%</strong></span>
                </div>
                <div className="flex items-center gap-1">
                  <Radio className="w-3 h-3 text-cyan-400" />
                  <span>RSSI: <strong className="text-slate-200">{dev.rssi} dBm</strong></span>
                </div>
                <div className="text-right text-[10px] text-slate-500">
                  {dev.lastPing}
                </div>
              </div>

              {/* Sensors capabilities tags */}
              <div className="flex flex-wrap gap-1 mt-2">
                {dev.sensors.map((sensor, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800"
                  >
                    {sensor}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Drawer Bottom Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-950 flex flex-col gap-2 font-mono">
          <button
            onClick={handleApplyCalibration}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs tracking-wider uppercase transition shadow-[0_0_15px_rgba(0,243,255,0.3)] flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 text-cyan-200" />
            <span>SYNC WEARABLE STREAM TO OMNI-SENSE HUD</span>
          </button>
          <p className="text-[10px] text-center text-slate-500">
            Biometric packets are piped directly into the Quantum Reality Friction model at 25 Hz.
          </p>
        </div>
      </div>
    </div>
  );
};
