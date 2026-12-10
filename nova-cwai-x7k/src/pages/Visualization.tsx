import React, { Suspense, useRef, useState, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '@/store/useStore';
import { useNavigate } from 'react-router-dom';
import { StatusBadge, ProviderBadge, DemoBanner, Card } from '@/components/ui';
import type { Resource } from '@/types';
import { getNodeColor } from '@/utils/formatters';
import { PROVIDER_COLORS } from '@/utils/constants';
import { Info } from 'lucide-react';

// ─── Resource node component ──────────────────────────────────
function ResourceNode({
  resource,
  position,
  onSelect,
  isSelected,
}: {
  resource: Resource;
  position: [number, number, number];
  onSelect: (r: Resource) => void;
  isSelected: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);
  const color = getNodeColor(resource.status);
  const size = resource.wasteScore >= 61 ? 0.4 : resource.wasteScore >= 31 ? 0.32 : 0.26;

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    if (isSelected || hovered) {
      meshRef.current.rotation.y += delta * 1.5;
    }
    if (resource.wasteScore >= 61) {
      const s = 1 + Math.sin(Date.now() * 0.003) * 0.12;
      meshRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onSelect(resource); }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        castShadow
      >
        <sphereGeometry args={[size, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={hovered || isSelected ? color : '#000000'}
          emissiveIntensity={hovered ? 0.5 : isSelected ? 0.8 : 0}
          roughness={0.3}
          metalness={0.4}
        />
      </mesh>

      <Text
        position={[0, size + 0.2, 0]}
        fontSize={0.12}
        color={hovered || isSelected ? '#ffffff' : '#e2e8f0'}
        anchorX="center"
        anchorY="bottom"
      >
        {resource.name.length > 14 ? resource.name.slice(0, 14) + '…' : resource.name}
      </Text>

      {resource.wasteScore >= 61 && (
        <Text
          position={[0, -(size + 0.2), 0]}
          fontSize={0.11}
          color="#ef4444"
          anchorX="center"
          anchorY="top"
        >
          {resource.wasteScore}/100
        </Text>
      )}
    </group>
  );
}

// ─── Cloud provider cluster ────────────────────────────────────
function ProviderCluster({
  provider,
  resources,
  center,
  onSelect,
  selectedId,
}: {
  provider: string;
  resources: Resource[];
  center: [number, number, number];
  onSelect: (r: Resource) => void;
  selectedId: string | null;
}) {
  const color = PROVIDER_COLORS[provider as keyof typeof PROVIDER_COLORS] ?? '#6b7280';
  const ringRef = useRef<THREE.Mesh>(null!);

  useFrame((_, delta) => {
    if (ringRef.current) ringRef.current.rotation.y += delta * 0.2;
  });

  const nodePositions: [number, number, number][] = resources.map((_, i) => {
    const angle = (i / resources.length) * Math.PI * 2;
    const radius = 1.8 + Math.floor(i / 8) * 0.8;
    const yOffset = (i % 2 === 0) ? 0.3 : -0.3;
    return [
      center[0] + Math.cos(angle) * radius,
      center[1] + yOffset,
      center[2] + Math.sin(angle) * radius,
    ];
  });

  return (
    <group>
      <mesh position={center}>
        <cylinderGeometry args={[0.6, 0.6, 0.08, 32]} />
        <meshStandardMaterial color={color} opacity={0.8} transparent roughness={0.5} metalness={0.6} />
      </mesh>

      <mesh ref={ringRef} position={center} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 0.72, 32]} />
        <meshBasicMaterial color={color} opacity={0.5} transparent side={THREE.DoubleSide} />
      </mesh>

      <Text
        position={[center[0], center[1] + 0.5, center[2]]}
        fontSize={0.22}
        color={color}
        anchorX="center"
      >
        {provider}
      </Text>

      {resources.map((r, i) => (
        <ResourceNode
          key={r.id}
          resource={r}
          position={nodePositions[i]}
          onSelect={onSelect}
          isSelected={selectedId === r.id}
        />
      ))}
    </group>
  );
}

// ─── Scene ────────────────────────────────────────────────────
function Scene({ resources, onSelect, selectedId }: {
  resources: Resource[];
  onSelect: (r: Resource) => void;
  selectedId: string | null;
}) {
  const awsResources = resources.filter(r => r.provider === 'AWS');
  const azureResources = resources.filter(r => r.provider === 'Azure');
  const gcpResources = resources.filter(r => r.provider === 'GCP');

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1.2} color="#ffffff" />
      <pointLight position={[-10, -10, -10]} intensity={0.4} color="#3b82f6" />
      <pointLight position={[0, 15, 0]} intensity={0.8} color="#ffffff" />

      <gridHelper args={[24, 24, '#334155', '#1e293b']} position={[0, -1.5, 0]} />

      <ProviderCluster provider="AWS" resources={awsResources} center={[-5, 0, 0]} onSelect={onSelect} selectedId={selectedId} />
      <ProviderCluster provider="Azure" resources={azureResources} center={[5, 0, 2]} onSelect={onSelect} selectedId={selectedId} />
      <ProviderCluster provider="GCP" resources={gcpResources} center={[0, 0, -5]} onSelect={onSelect} selectedId={selectedId} />

      <mesh position={[0, 0.5, 0]}>
        <octahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial color="#3b82f6" emissive="#1d4ed8" emissiveIntensity={0.5} roughness={0.2} metalness={0.8} />
      </mesh>
      <Text position={[0, 1.2, 0]} fontSize={0.18} color="#93c5fd" anchorX="center">
        CloudWaste AI
      </Text>

      <OrbitControls
        enablePan
        enableZoom
        enableRotate
        minDistance={3}
        maxDistance={25}
        target={[0, 0, 0]}
      />
    </>
  );
}

// ─── Main page ────────────────────────────────────────────────
export default function VisualizationPage() {
  const { resources } = useStore();
  const navigate = useNavigate();
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [error, setError] = useState(false);

  const handleSelect = useCallback((r: Resource) => {
    setSelectedResource(prev => prev?.id === r.id ? null : r);
  }, []);

  const legend = [
    { color: '#ef4444', label: 'Critical Waste' },
    { color: '#f97316', label: 'High Waste' },
    { color: '#eab308', label: 'Underutilized' },
    { color: '#22c55e', label: 'Efficient' },
  ];

  if (error) {
    return (
      <div className="p-6">
        <DemoBanner />
        <Card className="p-8 text-center mt-4">
          <div className="text-slate-500 mb-4">3D visualization encountered an error. Please reload.</div>
          <button onClick={() => setError(false)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
            Retry
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <DemoBanner message="AR Preview — Interactive browser-based 3D infrastructure visualization. No special hardware required." />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* 3D Canvas */}
        <div className="lg:col-span-3">
          <Card className="overflow-hidden" style={{ height: '600px' } as React.CSSProperties}>
            <div className="bg-slate-900 h-full relative rounded-xl overflow-hidden">
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                <div className="bg-slate-800/90 backdrop-blur-sm rounded-lg px-3 py-1.5 text-white text-xs font-semibold flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  AR Preview — 3D Infrastructure
                </div>
              </div>
              <div className="absolute bottom-4 left-4 z-10">
                <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg px-2 py-1 text-slate-300 text-xs">
                  🖱 Drag to rotate · Scroll to zoom · Right-click to pan
                </div>
              </div>

              <Suspense fallback={
                <div className="flex items-center justify-center h-full">
                  <div className="text-slate-400 text-sm flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    Loading 3D visualization...
                  </div>
                </div>
              }>
                <Canvas
                  camera={{ position: [8, 6, 12], fov: 50 }}
                  shadows
                >
                  <Scene resources={resources} onSelect={handleSelect} selectedId={selectedResource?.id ?? null} />
                </Canvas>
              </Suspense>
            </div>
          </Card>
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          <Card className="p-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Node Legend</h3>
            <div className="space-y-2">
              {legend.map(l => (
                <div key={l.label} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: l.color }} />
                  <span className="text-xs text-slate-700">{l.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 space-y-1">
              {(['AWS', 'Azure', 'GCP'] as const).map(p => (
                <div key={p} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded flex-shrink-0" style={{ backgroundColor: PROVIDER_COLORS[p] }} />
                  <span className="text-xs text-slate-700">{p}: {resources.filter(r => r.provider === p).length} resources</span>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100">
              <div className="text-xs text-slate-500">Total: <strong className="text-slate-700">{resources.length} resources</strong></div>
              <div className="text-xs text-red-500 mt-0.5">
                <strong>{resources.filter(r => r.wasteScore >= 61).length} high-waste</strong> (larger/pulsing nodes)
              </div>
            </div>
          </Card>

          {selectedResource ? (
            <Card className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900">{selectedResource.name}</h3>
                <button onClick={() => setSelectedResource(null)} className="text-slate-400 hover:text-slate-600 text-xs">✕</button>
              </div>
              <div className="space-y-2 text-sm mb-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">Provider</span>
                  <ProviderBadge provider={selectedResource.provider} size="sm" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Status</span>
                  <StatusBadge status={selectedResource.status} size="sm" />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">CPU</span>
                  <span className={`font-semibold ${selectedResource.cpuUtilization < 20 ? 'text-red-600' : 'text-green-600'}`}>
                    {selectedResource.cpuUtilization}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Memory</span>
                  <span className={`font-semibold ${selectedResource.memoryUtilization < 20 ? 'text-red-600' : 'text-green-600'}`}>
                    {selectedResource.memoryUtilization}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Waste Score</span>
                  <span className={`font-bold ${selectedResource.wasteScore >= 61 ? 'text-red-600' : selectedResource.wasteScore >= 31 ? 'text-yellow-600' : 'text-green-600'}`}>
                    {selectedResource.wasteScore}/100
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Monthly Cost</span>
                  <span className="font-semibold">₹{selectedResource.monthlyCost.toLocaleString('en-IN')}</span>
                </div>
                {selectedResource.monthlySaving > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Potential Saving</span>
                    <span className="font-semibold text-green-600">₹{selectedResource.monthlySaving.toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>
              {selectedResource.recommendation !== 'No action required' && (
                <div className="bg-amber-50 rounded-lg p-2 text-xs text-amber-800 mb-3">
                  {selectedResource.recommendation}
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/simulator?resource=${selectedResource.id}`)}
                  className="flex-1 text-xs bg-blue-600 text-white py-1.5 rounded-lg hover:bg-blue-700 font-semibold transition-colors"
                >
                  Simulate
                </button>
                <button
                  onClick={() => navigate(`/resources?highlight=${selectedResource.id}`)}
                  className="flex-1 text-xs border border-slate-200 text-slate-700 py-1.5 rounded-lg hover:bg-slate-50 font-medium transition-colors"
                >
                  Details
                </button>
              </div>
            </Card>
          ) : (
            <Card className="p-4">
              <div className="flex flex-col items-center text-center py-4 text-slate-400">
                <Info className="w-8 h-8 mb-2" />
                <p className="text-xs">Click a node in the 3D view to see resource details</p>
                <p className="text-xs mt-1 text-red-400">Red/pulsing nodes = High waste</p>
              </div>
            </Card>
          )}

          <Card className="p-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Waste Summary</h3>
            <div className="space-y-2">
              {[
                { label: 'Critical/High Waste', count: resources.filter(r => r.wasteScore >= 61).length, color: 'text-red-600' },
                { label: 'Underutilized', count: resources.filter(r => r.wasteScore >= 31 && r.wasteScore < 61).length, color: 'text-yellow-600' },
                { label: 'Efficient', count: resources.filter(r => r.wasteScore < 31).length, color: 'text-green-600' },
              ].map(s => (
                <div key={s.label} className="flex justify-between items-center">
                  <span className="text-xs text-slate-600">{s.label}</span>
                  <span className={`text-sm font-bold ${s.color}`}>{s.count}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

