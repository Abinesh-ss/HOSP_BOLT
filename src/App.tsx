import React, { useState, useEffect, useRef } from 'react';
import FrontendShell from "./FrontendShell";
import { MapPin, Navigation, Building2, CreditCard, QrCode, Upload, Plus, Trash2, Link2, Save, LogOut, User, Check, Camera, Compass, Search, ArrowRight, Zap, Target, Shield } from 'lucide-react';

// Simulated Database with Persistent Storage
const initDB = () => {
  const stored = localStorage.getItem('hospitalNavDB');
  if (stored) return JSON.parse(stored);
  
  return {
    hospitals: [],
    users: [],
    maps: [],
    nodes: [],
    edges: [],
    qrCodes: [],
    sessions: []
  };
};

// AI Map Analysis Simulator
const analyzeMap = async (file) => {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Simulate AI-detected locations from the map
  const detectedLocations = [
    { name: "Main Entrance", x: 100, y: 300, type: "entrance" },
    { name: "Reception", x: 200, y: 300, type: "service" },
    { name: "Emergency Room", x: 200, y: 150, type: "department" },
    { name: "Radiology", x: 400, y: 150, type: "department" },
    { name: "Laboratory", x: 400, y: 300, type: "department" },
    { name: "Pharmacy", x: 400, y: 450, type: "service" },
    { name: "ICU", x: 600, y: 150, type: "department" },
    { name: "Ward 1", x: 600, y: 300, type: "ward" },
    { name: "Ward 2", x: 600, y: 450, type: "ward" },
    { name: "Cafeteria", x: 350, y: 500, type: "service" },
    { name: "Restrooms", x: 250, y: 500, type: "facility" }
  ];
  
  // Auto-generate connections based on proximity
  const connections = [];
  detectedLocations.forEach((loc1, i) => {
    detectedLocations.forEach((loc2, j) => {
      if (i < j) {
        const distance = Math.sqrt(
          Math.pow(loc2.x - loc1.x, 2) + Math.pow(loc2.y - loc1.y, 2)
        );
        if (distance < 250) {
          connections.push({
            start: i,
            end: j,
            distance: Math.round(distance / 10)
          });
        }
      }
    });
  });
  
  return { locations: detectedLocations, connections };
};

// Dijkstra's Algorithm
const dijkstra = (nodes, edges, startId, endId) => {
  const distances = {};
  const previous = {};
  const unvisited = new Set();
  
  nodes.forEach(node => {
    distances[node.id] = Infinity;
    previous[node.id] = null;
    unvisited.add(node.id);
  });
  
  distances[startId] = 0;
  
  while (unvisited.size > 0) {
    let current = null;
    let minDist = Infinity;
    
    unvisited.forEach(id => {
      if (distances[id] < minDist) {
        minDist = distances[id];
        current = id;
      }
    });
    
    if (current === null || current === endId) break;
    unvisited.delete(current);
    
    const neighbors = edges.filter(e => 
      e.start_node_id === current || e.end_node_id === current
    );
    
    neighbors.forEach(edge => {
      const neighbor = edge.start_node_id === current ? edge.end_node_id : edge.start_node_id;
      if (!unvisited.has(neighbor)) return;
      
      const alt = distances[current] + edge.distance;
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = current;
      }
    });
  }
  
  const path = [];
  let current = endId;
  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }
  
  return { path, distance: distances[endId] };
};

// Pricing Plans Component
const PricingPlans = ({ onSelectPlan, onBack }) => {
  const plans = [
    {
      name: "Starter",
      price: 49,
      features: [
        "Up to 50 locations",
        "Basic QR code generation",
        "Email support",
        "1 floor map",
        "Monthly updates"
      ],
      recommended: false
    },
    {
      name: "Professional",
      price: 99,
      features: [
        "Up to 200 locations",
        "Advanced QR analytics",
        "Priority support",
        "Up to 5 floor maps",
        "Real-time updates",
        "Custom branding"
      ],
      recommended: true
    },
    {
      name: "Enterprise",
      price: 199,
      features: [
        "Unlimited locations",
        "API access",
        "24/7 dedicated support",
        "Unlimited floor maps",
        "Real-time analytics",
        "White-label solution",
        "Multi-hospital support"
      ],
      recommended: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Plan</h1>
          <p className="text-xl text-gray-600">Select the perfect plan for your hospital</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`bg-white rounded-2xl shadow-xl p-8 relative ${
                plan.recommended ? 'ring-4 ring-blue-600 transform scale-105' : ''
              }`}
            >
              {plan.recommended && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Recommended
                  </span>
                </div>
              )}
              
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-5xl font-bold text-gray-900">${plan.price}</span>
                  <span className="text-gray-600 ml-2">/month</span>
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="text-green-600 flex-shrink-0" size={20} />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => onSelectPlan(plan)}
                className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                  plan.recommended
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                }`}
              >
                Select {plan.name}
              </button>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button
            onClick={onBack}
            className="text-gray-600 hover:text-gray-900 underline"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

// Map Upload Component
const MapUpload = ({ onMapProcessed, hospitalId }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(selectedFile);
    }
  };

  const processMap = async () => {
    if (!file) return;
    
    setProcessing(true);
    setProgress(0);

    // Simulate processing steps
    const steps = [
      { delay: 500, progress: 20, text: "Uploading map..." },
      { delay: 800, progress: 40, text: "Analyzing image..." },
      { delay: 1000, progress: 60, text: "Detecting locations..." },
      { delay: 700, progress: 80, text: "Creating navigation graph..." },
      { delay: 500, progress: 100, text: "Finalizing..." }
    ];

    for (const step of steps) {
      await new Promise(resolve => setTimeout(resolve, step.delay));
      setProgress(step.progress);
    }

    const analysis = await analyzeMap(file);
    onMapProcessed(analysis, preview);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <Upload className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Hospital Floor Plan</h1>
          <p className="text-gray-600">Upload your hospital map as PDF or image (PNG, JPG)</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          {!file ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-4 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-500 transition-colors"
            >
              <Upload className="mx-auto text-gray-400 mb-4" size={64} />
              <p className="text-xl font-semibold text-gray-700 mb-2">
                Click to upload or drag and drop
              </p>
              <p className="text-gray-500">PDF, PNG, JPG up to 10MB</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-4">Preview:</h3>
                <div className="border rounded-lg overflow-hidden">
                  <img src={preview} alt="Map preview" className="w-full h-64 object-contain bg-gray-100" />
                </div>
                <p className="text-sm text-gray-600 mt-2">File: {file.name}</p>
              </div>

              {processing ? (
                <div>
                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Processing map...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full transition-all duration-300 rounded-full"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-blue-600">
                    <Zap className="animate-pulse" size={20} />
                    <span>AI is analyzing your map...</span>
                  </div>
                </div>
              ) : (
                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      setFile(null);
                      setPreview(null);
                    }}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-semibold"
                  >
                    Choose Different File
                  </button>
                  <button
                    onClick={processMap}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
                  >
                    Process Map with AI
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Digital Map Editor Component
const DigitalMapEditor = ({ mapData, preview, onSave, hospitalId }) => {
  const [nodes, setNodes] = useState(mapData.locations.map((loc, i) => ({
    id: i + 1,
    ...loc
  })));
  const [edges, setEdges] = useState(mapData.connections.map((conn, i) => ({
    id: i + 1,
    start_node_id: conn.start + 1,
    end_node_id: conn.end + 1,
    distance: conn.distance
  })));
  const [selectedNode, setSelectedNode] = useState(null);

  const updateNodeName = (nodeId, newName) => {
    setNodes(nodes.map(n => n.id === nodeId ? { ...n, name: newName } : n));
  };

  const deleteNode = (nodeId) => {
    setNodes(nodes.filter(n => n.id !== nodeId));
    setEdges(edges.filter(e => e.start_node_id !== nodeId && e.end_node_id !== nodeId));
  };

  const handleSave = () => {
    onSave({ nodes, edges, mapImage: preview });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Review AI-Generated Map</h1>
            <p className="text-gray-600">Review and edit the detected locations and connections</p>
          </div>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
          >
            <Save size={20} />
            Save & Continue
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Interactive Map</h2>
              <div className="relative border-2 border-gray-200 rounded-lg overflow-hidden" style={{ height: '500px' }}>
                <svg width="100%" height="100%" viewBox="0 0 800 600">
                  <image href={preview} width="800" height="600" opacity="0.3" />
                  
                  {edges.map(edge => {
                    const start = nodes.find(n => n.id === edge.start_node_id);
                    const end = nodes.find(n => n.id === edge.end_node_id);
                    if (!start || !end) return null;
                    return (
                      <line
                        key={edge.id}
                        x1={start.x}
                        y1={start.y}
                        x2={end.x}
                        y2={end.y}
                        stroke="#3b82f6"
                        strokeWidth="3"
                        opacity="0.6"
                      />
                    );
                  })}
                  
                  {nodes.map(node => (
                    <g key={node.id} onClick={() => setSelectedNode(node.id)}>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="12"
                        fill={selectedNode === node.id ? "#ef4444" : "#3b82f6"}
                        stroke="white"
                        strokeWidth="3"
                        className="cursor-pointer hover:opacity-80"
                      />
                      <text
                        x={node.x}
                        y={node.y - 20}
                        textAnchor="middle"
                        fontSize="13"
                        fill="#1e293b"
                        fontWeight="600"
                        className="pointer-events-none"
                      >
                        {node.name}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Target size={20} className="text-blue-600" />
                Detected Locations ({nodes.length})
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {nodes.map(node => (
                  <div
                    key={node.id}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedNode === node.id
                        ? 'bg-blue-100 border-2 border-blue-600'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                    onClick={() => setSelectedNode(node.id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <input
                        type="text"
                        value={node.name}
                        onChange={(e) => updateNodeName(node.id, e.target.value)}
                        className="font-semibold bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-1"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNode(node.id);
                        }}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2 py-1 bg-blue-200 text-blue-800 rounded">{node.type}</span>
                      <span className="text-gray-500">({node.x}, {node.y})</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-start gap-3">
                <Zap className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <p className="font-semibold text-blue-900 mb-1">AI Detection Complete</p>
                  <p className="text-sm text-blue-700">
                    We've detected {nodes.length} locations and {edges.length} connections. 
                    Click any location to edit or delete it.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// QR Code Generator Component
const QRCodeGenerator = ({ nodes, hospitalId, onContinue }) => {
  const [selectedNodes, setSelectedNodes] = useState([]);
  const [generatedCodes, setGeneratedCodes] = useState([]);

  const generateQRCodes = () => {
    const codes = selectedNodes.map(nodeId => {
      const node = nodes.find(n => n.id === nodeId);
      return {
        nodeId,
        nodeName: node.name,
        url: `${window.location.origin}/#/navigate/${hospitalId}/${nodeId}`,
        qrData: `HOSPITAL_NAV_${hospitalId}_${nodeId}`
      };
    });
    setGeneratedCodes(codes);
  };

  const toggleNode = (nodeId) => {
    setSelectedNodes(prev =>
      prev.includes(nodeId)
        ? prev.filter(id => id !== nodeId)
        : [...prev, nodeId]
    );
  };

  const printQRCodes = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-600 rounded-full mb-4">
            <QrCode className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Generate QR Codes</h1>
          <p className="text-gray-600">Select locations where you want to place QR codes</p>
        </div>

        {generatedCodes.length === 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Select Locations</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {nodes.map(node => (
                  <label
                    key={node.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedNodes.includes(node.id)}
                      onChange={() => toggleNode(node.id)}
                      className="w-5 h-5 text-blue-600 rounded"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{node.name}</p>
                      <p className="text-sm text-gray-500">{node.type}</p>
                    </div>
                  </label>
                ))}
              </div>
              <button
                onClick={generateQRCodes}
                disabled={selectedNodes.length === 0}
                className="w-full mt-6 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Generate {selectedNodes.length} QR Codes
              </button>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-8 border-2 border-purple-200">
              <h3 className="text-xl font-bold text-gray-900 mb-4">How It Works</h3>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">1</div>
                  <div>
                    <p className="font-semibold text-gray-900">Select Entrance Points</p>
                    <p className="text-sm text-gray-600">Choose locations where visitors enter (main entrance, parking, etc.)</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">2</div>
                  <div>
                    <p className="font-semibold text-gray-900">Generate QR Codes</p>
                    <p className="text-sm text-gray-600">System creates unique QR codes for each location</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">3</div>
                  <div>
                    <p className="font-semibold text-gray-900">Print & Place</p>
                    <p className="text-sm text-gray-600">Print QR codes and place them at respective locations</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">4</div>
                  <div>
                    <p className="font-semibold text-gray-900">Visitors Scan</p>
                    <p className="text-sm text-gray-600">Patients scan and get instant navigation to their destination</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Generated QR Codes</h2>
              <div className="flex gap-3">
                <button
                  onClick={printQRCodes}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
                >
                  Print All
                </button>
                <button
                  onClick={onContinue}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                >
                  Complete Setup
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6 print:grid-cols-2">
              {generatedCodes.map((code, idx) => (
                <div key={idx} className="bg-white rounded-xl shadow-lg p-6 print:break-inside-avoid">
                  <div className="text-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{code.nodeName}</h3>
                    <p className="text-sm text-gray-600">Scan to navigate from here</p>
                  </div>
                  
                  <div className="flex justify-center mb-4">
                    <div className="w-48 h-48 bg-white border-4 border-purple-600 rounded-lg flex items-center justify-center">
                      <QrCode size={120} className="text-purple-600" />
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-xs text-gray-500 font-mono break-all">{code.qrData}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Patient Navigation Component with Sensors
const PatientNavigation = ({ db, hospitalId, startNodeId }) => {
  const [destination, setDestination] = useState('');
  const [route, setRoute] = useState(null);
  const [currentPosition, setCurrentPosition] = useState(null);
  const [orientation, setOrientation] = useState(0);
  const [sensorData, setSensorData] = useState({ compass: 0, tilt: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [nearbyQR, setNearbyQR] = useState(null);

  const hospital = db.hospitals.find(h => h.id == hospitalId);
  const nodes = db.nodes.filter(n => n.hospital_id == hospitalId);
  const edges = db.edges.filter(e => e.hospital_id == hospitalId);
  const startNode = nodes.find(n => n.id == startNodeId);

  useEffect(() => {
    if (startNodeId) {
      setCurrentPosition(parseInt(startNodeId));
    }
  }, [startNodeId]);

  // Request sensor permissions and start tracking
  useEffect(() => {
    let orientationHandler;
    let motionHandler;

    const requestSensorPermissions = async () => {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
          const permission = await DeviceOrientationEvent.requestPermission();
          if (permission === 'granted') {
            startSensorTracking();
          }
        } catch (error) {
          console.log('Sensor permission denied');
        }
      } else {
        startSensorTracking();
      }
    };

    const startSensorTracking = () => {
      orientationHandler = (event) => {
        const compass = event.alpha || 0; // Compass direction
        const tilt = event.beta || 0; // Forward/backward tilt
        setSensorData({ compass: Math.round(compass), tilt: Math.round(tilt) });
        setOrientation(compass);
      };

      motionHandler = (event) => {
        // Can use accelerometer data for step detection
        const acceleration = event.accelerationIncludingGravity;
        // Step detection logic can be added here
      };

      window.addEventListener('deviceorientation', orientationHandler);
      window.addEventListener('devicemotion', motionHandler);
    };

    requestSensorPermissions();

    return () => {
      if (orientationHandler) window.removeEventListener('deviceorientation', orientationHandler);
      if (motionHandler) window.removeEventListener('devicemotion', motionHandler);
    };
  }, []);

  const calculateRoute = () => {
    if (!destination || !currentPosition) return;
    
    const result = dijkstra(nodes, edges, currentPosition, parseInt(destination));
    setRoute(result);
  };

  const getNodeName = (id) => nodes.find(n => n.id === id)?.name || 'Unknown';

  const filteredNodes = nodes.filter(n => 
    n.id !== currentPosition && 
    n.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const simulateQRScan = (nodeId) => {
    setCurrentPosition(nodeId);
    setNearbyQR(nodeId);
    setTimeout(() => setNearbyQR(null), 3000);
    
    // Recalculate route if destination is set
    if (destination) {
      const result = dijkstra(nodes, edges, nodeId, parseInt(destination));
      setRoute(result);
    }
  };

  const getDirectionArrow = () => {
    if (!route || route.path.length < 2) return 0;
    
    const currentIdx = route.path.indexOf(currentPosition);
    if (currentIdx === -1 || currentIdx === route.path.length - 1) return 0;
    
    const current = nodes.find(n => n.id === currentPosition);
    const next = nodes.find(n => n.id === route.path[currentIdx + 1]);
    
    if (!current || !next) return 0;
    
    const angle = Math.atan2(next.y - current.y, next.x - current.x) * (180 / Math.PI);
    return angle - orientation; // Adjust based on device orientation
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pb-20">
      {/* Header */}
      <div className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Navigation className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">{hospital?.name}</h1>
                <p className="text-xs text-gray-600">Indoor Navigation</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Compass size={20} className="text-blue-600" />
              <span className="font-mono">{sensorData.compass}°</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Current Location Banner */}
        {nearbyQR && (
          <div className="mb-4 p-4 bg-green-100 border-2 border-green-500 rounded-lg animate-pulse">
            <div className="flex items-center gap-2">
              <Check className="text-green-600" size={20} />
              <p className="font-semibold text-green-900">
                QR Code Scanned! Position updated to {getNodeName(nearbyQR)}
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg p-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="text-blue-600" size={20} />
            <span className="font-semibold text-gray-900">Current Location:</span>
            <span className="text-blue-600 font-bold">{startNode?.name || getNodeName(currentPosition)}</span>
          </div>

          {/* Search Destination */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search for department, room, or service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Destination Selector */}
          {searchQuery && (
            <div className="mb-3 max-h-48 overflow-y-auto border rounded-lg">
              {filteredNodes.map(node => (
                <button
                  key={node.id}
                  onClick={() => {
                    setDestination(node.id);
                    setSearchQuery('');
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b last:border-b-0"
                >
                  <p className="font-semibold text-gray-900">{node.name}</p>
                  <p className="text-sm text-gray-600">{node.type}</p>
                </button>
              ))}
              {filteredNodes.length === 0 && (
                <p className="px-4 py-3 text-gray-500 text-center">No locations found</p>
              )}
            </div>
          )}

          {destination && !route && (
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg mb-3">
              <div>
                <p className="text-sm text-gray-600">Going to:</p>
                <p className="font-semibold text-gray-900">{getNodeName(parseInt(destination))}</p>
              </div>
              <button
                onClick={() => setDestination('')}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 size={20} />
              </button>
            </div>
          )}

          <button
            onClick={calculateRoute}
            disabled={!destination}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Navigation size={20} />
            Get Directions
          </button>
        </div>

        {/* Route Display */}
        {route && route.path.length > 0 && (
          <>
            {/* AR-style Direction Indicator */}
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-2xl p-6 mb-4 text-white">
              <div className="text-center mb-4">
                <p className="text-sm opacity-90 mb-2">Distance to Destination</p>
                <p className="text-5xl font-bold">{route.distance}m</p>
              </div>
              
              <div className="flex justify-center mb-4">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 border-4 border-white rounded-full opacity-30"></div>
                  <div 
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ transform: `rotate(${getDirectionArrow()}deg)` }}
                  >
                    <ArrowRight size={48} className="text-white" />
                  </div>
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-sm opacity-90">Follow the arrow</p>
                <p className="font-semibold">Hold phone flat and turn to align</p>
              </div>
            </div>

            {/* Turn-by-Turn Instructions */}
            <div className="bg-white rounded-xl shadow-lg p-4 mb-4">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Navigation size={20} className="text-blue-600" />
                Turn-by-Turn Directions
              </h3>
              <div className="space-y-3">
                {route.path.map((nodeId, idx) => {
                  const isCurrent = nodeId === currentPosition;
                  const isPast = route.path.indexOf(currentPosition) > idx;
                  
                  return (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                          isCurrent ? 'bg-blue-600 text-white ring-4 ring-blue-200' :
                          isPast ? 'bg-gray-300 text-gray-600' :
                          idx === 0 ? 'bg-green-600 text-white' :
                          idx === route.path.length - 1 ? 'bg-red-600 text-white' :
                          'bg-gray-200 text-gray-600'
                        }`}>
                          {idx + 1}
                        </div>
                        {idx < route.path.length - 1 && (
                          <div className={`w-0.5 h-8 ${isPast ? 'bg-gray-300' : 'bg-blue-200'}`} />
                        )}
                      </div>
                      <div className="flex-1 pt-1">
                        <p className={`font-semibold ${isCurrent ? 'text-blue-600' : isPast ? 'text-gray-400' : 'text-gray-900'}`}>
                          {getNodeName(nodeId)}
                        </p>
                        {isCurrent && (
                          <p className="text-sm text-blue-600 font-semibold">📍 You are here</p>
                        )}
                        {idx === 0 && !isCurrent && <p className="text-sm text-green-600">Starting point</p>}
                        {idx === route.path.length - 1 && <p className="text-sm text-red-600">Destination</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Map */}
            <div className="bg-white rounded-xl shadow-lg p-4">
              <h3 className="font-bold text-gray-900 mb-4">Map View</h3>
              <div className="relative border-2 border-gray-200 rounded-lg overflow-hidden" style={{ height: '400px' }}>
                <svg width="100%" height="100%" viewBox="0 0 800 600">
                  <rect width="800" height="600" fill="#f0f0f0" />
                  
                  {edges.map((edge, idx) => {
                    const start = nodes.find(n => n.id === edge.start_node_id);
                    const end = nodes.find(n => n.id === edge.end_node_id);
                    if (!start || !end) return null;
                    return (
                      <line
                        key={idx}
                        x1={start.x}
                        y1={start.y}
                        x2={end.x}
                        y2={end.y}
                        stroke="#cbd5e1"
                        strokeWidth="2"
                      />
                    );
                  })}
                  
                  {route.path.map((nodeId, idx) => {
                    if (idx === route.path.length - 1) return null;
                    const start = nodes.find(n => n.id === nodeId);
                    const end = nodes.find(n => n.id === route.path[idx + 1]);
                    if (!start || !end) return null;
                    
                    const isPast = route.path.indexOf(currentPosition) > idx;
                    
                    return (
                      <line
                        key={`route-${idx}`}
                        x1={start.x}
                        y1={start.y}
                        x2={end.x}
                        y2={end.y}
                        stroke={isPast ? "#9ca3af" : "#3b82f6"}
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                    );
                  })}
                  
                  {nodes.map(node => {
                    const isInRoute = route.path.includes(node.id);
                    const isCurrent = node.id === currentPosition;
                    const isDestination = node.id == destination;
                    
                    return (
                      <g key={node.id}>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isInRoute ? "12" : "6"}
                          fill={isCurrent ? "#3b82f6" : isDestination ? "#ef4444" : isInRoute ? "#10b981" : "#94a3b8"}
                          stroke="white"
                          strokeWidth="3"
                        />
                        {isCurrent && (
                          <>
                            <circle cx={node.x} cy={node.y} r="18" fill="none" stroke="#3b82f6" strokeWidth="2" opacity="0.5">
                              <animate attributeName="r" from="12" to="24" dur="1.5s" repeatCount="indefinite" />
                              <animate attributeName="opacity" from="0.5" to="0" dur="1.5s" repeatCount="indefinite" />
                            </circle>
                            <text
                              x={node.x}
                              y={node.y - 25}
                              textAnchor="middle"
                              fontSize="13"
                              fill="#1e293b"
                              fontWeight="700"
                            >
                              📍 {node.name}
                            </text>
                          </>
                        )}
                        {isInRoute && !isCurrent && (
                          <text
                            x={node.x}
                            y={node.y - 18}
                            textAnchor="middle"
                            fontSize="11"
                            fill="#1e293b"
                            fontWeight="600"
                          >
                            {node.name}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Sensor Data Display */}
            <div className="mt-4 bg-gray-800 text-white rounded-xl p-4">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Shield size={16} />
                Sensor Data (Real-time)
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400">Compass</p>
                  <p className="font-mono text-xl">{sensorData.compass}°</p>
                </div>
                <div>
                  <p className="text-gray-400">Device Tilt</p>
                  <p className="font-mono text-xl">{sensorData.tilt}°</p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* QR Code Scanner Simulation */}
        <div className="mt-6 bg-purple-50 rounded-xl p-6 border-2 border-purple-200">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Camera size={20} className="text-purple-600" />
            Scan QR Code at Checkpoints
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            As you move through the hospital, scan QR codes at junctions to update your location
          </p>
          <div className="grid grid-cols-2 gap-2">
            {nodes.slice(0, 6).map(node => (
              <button
                key={node.id}
                onClick={() => simulateQRScan(node.id)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-semibold"
              >
                Scan at {node.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Admin Dashboard Component
const AdminDashboard = ({ db, setDb, hospitalId, onLogout }) => {
  const hospital = db.hospitals.find(h => h.id === hospitalId);
  const nodes = db.nodes.filter(n => n.hospital_id === hospitalId);
  const edges = db.edges.filter(e => e.hospital_id === hospitalId);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Building2 className="text-blue-600" size={28} />
            <h1 className="text-xl font-bold text-gray-900">{hospital?.name}</h1>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center gap-3 mb-2">
              <Check className="text-green-600" size={24} />
              <h3 className="font-semibold">Status</h3>
            </div>
            <p className="text-2xl font-bold">Active</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="text-blue-600" size={24} />
              <h3 className="font-semibold">Locations</h3>
            </div>
            <p className="text-2xl font-bold">{nodes.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center gap-3 mb-2">
              <Link2 className="text-purple-600" size={24} />
              <h3 className="font-semibold">Connections</h3>
            </div>
            <p className="text-2xl font-bold">{edges.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center gap-3 mb-2">
              <QrCode className="text-orange-600" size={24} />
              <h3 className="font-semibold">QR Codes</h3>
            </div>
            <p className="text-2xl font-bold">{db.qrCodes.filter(q => q.hospital_id === hospitalId).length}</p>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-lg p-8 text-center">
          <Check className="mx-auto text-green-600 mb-4" size={64} />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Setup Complete!</h2>
          <p className="text-xl text-gray-600 mb-6">
            Your hospital navigation system is now live. Visitors can scan QR codes to navigate.
          </p>
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-blue-100 text-blue-900 rounded-lg">
            <Shield size={20} />
            <span className="font-semibold">System Status: Operational</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Registration Component
const Registration = ({ onRegister }) => {
  const [formData, setFormData] = useState({
    hospitalName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleSubmit = () => {
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    if (!formData.hospitalName || !formData.email || !formData.password) {
      alert('Please fill all fields');
      return;
    }
    onRegister(formData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <Building2 className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Hospital Navigation SaaS</h1>
          <p className="text-gray-600">Create your hospital account</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hospital Name</label>
            <input
              type="text"
              value={formData.hospitalName}
              onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="City General Hospital"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="admin@hospital.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>

          <button
            onClick={handleSubmit}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Create Account & Choose Plan
          </button>
        </div>
      </div>
    </div>
  );
};

// Main App Component
const HospitalNavigationApp = () => {
  const [db, setDb] = useState(() => initDB());
  const [step, setStep] = useState('register'); // register, pricing, upload, editor, qr, dashboard, navigate
  const [currentHospital, setCurrentHospital] = useState(null);
  const [mapData, setMapData] = useState(null);
  const [mapPreview, setMapPreview] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    localStorage.setItem('hospitalNavDB', JSON.stringify(db));
  }, [db]);

  // Check URL for navigation mode
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#/navigate/')) {
      const parts = hash.split('/');
      const hospitalId = parseInt(parts[2]);
      const nodeId = parseInt(parts[3]);
      setCurrentHospital(hospitalId);
      setStep('navigate-' + nodeId);
    }
  }, []);

  const handleRegister = (formData) => {
    const hospitalId = db.hospitals.length + 1;
    const newHospital = {
      id: hospitalId,
      name: formData.hospitalName,
      email: formData.email,
      stripe_customer_id: `cus_${Date.now()}`,
      subscription_status: 'trialing'
    };
    
    const newUser = {
      id: db.users.length + 1,
      hospital_id: hospitalId,
      email: formData.email,
      password: formData.password, // In production, this would be hashed
      role: 'admin'
    };

    setDb({
      ...db,
      hospitals: [...db.hospitals, newHospital],
      users: [...db.users, newUser]
    });
    
    setCurrentHospital(hospitalId);
    setStep('pricing');
  };

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    
    // Update hospital subscription
    const updatedHospitals = db.hospitals.map(h =>
      h.id === currentHospital ? { ...h, subscription_status: 'active', plan: plan.name } : h
    );
    
    setDb({ ...db, hospitals: updatedHospitals });
    setStep('upload');
  };

  const handleMapProcessed = (analysis, preview) => {
    setMapData(analysis);
    setMapPreview(preview);
    setStep('editor');
  };

  const handleSaveMap = (editedData) => {
    const mapId = db.maps.length + 1;
    
    const newMap = {
      id: mapId,
      hospital_id: currentHospital,
      floor_plan_url: editedData.mapImage,
      is_active: true
    };

    const newNodes = editedData.nodes.map(node => ({
      ...node,
      hospital_id: currentHospital,
      map_id: mapId
    }));

    const newEdges = editedData.edges.map(edge => ({
      ...edge,
      hospital_id: currentHospital,
      map_id: mapId
    }));

    setDb({
      ...db,
      maps: [...db.maps, newMap],
      nodes: [...db.nodes, ...newNodes],
      edges: [...db.edges, ...newEdges]
    });

    setStep('qr');
  };

  const handleQRComplete = () => {
    setStep('dashboard');
  };

  const handleLogout = () => {
    setCurrentHospital(null);
    setStep('register');
    setMapData(null);
    setMapPreview(null);
    setSelectedPlan(null);
  };

  // Navigation mode
  if (step.startsWith('navigate-')) {
    const startNodeId = parseInt(step.split('-')[1]);
    return <PatientNavigation db={db} hospitalId={currentHospital} startNodeId={startNodeId} />;
  }

  // Main flow
  if (step === 'register') {
    return <Registration onRegister={handleRegister} />;
  }

  if (step === 'pricing') {
    return <PricingPlans onSelectPlan={handleSelectPlan} onBack={handleLogout} />;
  }

  if (step === 'upload') {
    return <MapUpload onMapProcessed={handleMapProcessed} hospitalId={currentHospital} />;
  }

  if (step === 'editor' && mapData) {
    return (
      <DigitalMapEditor
        mapData={mapData}
        preview={mapPreview}
        onSave={handleSaveMap}
        hospitalId={currentHospital}
      />
    );
  }

  if (step === 'qr') {
    const hospitalNodes = db.nodes.filter(n => n.hospital_id === currentHospital);
    return (
      <QRCodeGenerator
        nodes={hospitalNodes}
        hospitalId={currentHospital}
        onContinue={handleQRComplete}
      />
    );
  }

  if (step === 'dashboard') {
    return (
      <AdminDashboard
        db={db}
        setDb={setDb}
        hospitalId={currentHospital}
        onLogout={handleLogout}
      />
    );
  }

  return <Registration onRegister={handleRegister} />;
};

export default HospitalNavigationApp;
