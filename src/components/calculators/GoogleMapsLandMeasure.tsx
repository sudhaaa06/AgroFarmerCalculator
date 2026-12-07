import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CheckCircle2,
  Compass,
  Focus,
  KeyRound,
  Layers,
  LocateFixed,
  MapPin,
  Navigation,
  Plus,
  RotateCcw,
  Satellite,
  Search,
  Sparkles,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  TAMIL_NADU_DISTRICTS,
  TamilNaduPlace,
} from '../../data/tamilNaduPlaces';
import { LandUnit, LatLngPoint } from '../../types/calculator';
import {
  computeGeodesicPolygonAreaSqMeters,
  computePolygonPerimeterMeters,
  convertLandArea,
  LAND_UNITS,
} from '../../utils/calculations';
import { formatNumber } from '../../utils/format';
import {
  getEffectiveGoogleMapsKey,
  loadGoogleMapsScript,
} from '../../utils/googleMapsLoader';
import {
  resolveVillageCoordinates,
  searchLocalTamilNaduPlaces,
  searchTamilNaduVillages,
  VillageSearchResult,
} from '../../utils/tnVillageSearch';
import { EmptyResultState, HeroResult, ResultStat } from '../ui/ResultCard';

type MapLayerType = 'hybrid' | 'clarity' | 'satellite' | 'roadmap' | 'terrain';

interface GoogleMapsLandMeasureProps {
  points: LatLngPoint[];
  onPointsChange: (points: LatLngPoint[]) => void;
  onAddPlotToList: (label: string, acresValue: number) => void;
  onUseInConverter: (acresValue: number) => void;
}

const DEFAULT_INDIA_CENTER: LatLngPoint = { lat: 10.787, lng: 79.1378 }; // Thanjavur

const SAMPLE_FARM_POLYGON: LatLngPoint[] = [
  { lat: 10.7882, lng: 79.1372 },
  { lat: 10.7882, lng: 79.1382 },
  { lat: 10.7876, lng: 79.1382 },
  { lat: 10.7876, lng: 79.1372 },
];

// Transparent 1x1 PNG so failed tiles never render broken-image or error graphics
const TRANSPARENT_TILE =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

export const GoogleMapsLandMeasure: React.FC<GoogleMapsLandMeasureProps> = ({
  points,
  onPointsChange,
  onAddPlotToList,
  onUseInConverter,
}) => {
  const { settings, updateSettings, showToast } = useApp();

  const effectiveKey = getEffectiveGoogleMapsKey(settings.googleMapsApiKey);
  const [apiKeyDraft, setApiKeyDraft] = useState(settings.googleMapsApiKey);
  const [showKeyEditor, setShowKeyEditor] = useState(false);

  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('thanjavur');
  const [activePlaceName, setActivePlaceName] = useState<string>('Thanjavur');

  const [mapLayer, setMapLayer] = useState<MapLayerType>('hybrid');
  const [zoomLevel, setZoomLevel] = useState<number>(16);
  const [searchText, setSearchText] = useState('');
  const [searchInDistrictOnly, setSearchInDistrictOnly] = useState(false);
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [searchResults, setSearchResults] = useState<VillageSearchResult[]>([]);
  const [plotLabel, setPlotLabel] = useState('Satellite Plot');
  const [googleReady, setGoogleReady] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);

  const selectedDistrict = useMemo(
    () =>
      TAMIL_NADU_DISTRICTS.find((d) => d.id === selectedDistrictId) ??
      TAMIL_NADU_DISTRICTS[0],
    [selectedDistrictId]
  );

  // Refs for Leaflet (instant zero-key live satellite engine)
  const leafletContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const leafletLayersRef = useRef<L.Layer[]>([]);
  const leafletMarkersRef = useRef<L.Marker[]>([]);
  const leafletPolygonRef = useRef<L.Polygon | null>(null);
  const leafletPlaceMarkerRef = useRef<L.CircleMarker | null>(null);
  const leafletVillageBoxRef = useRef<L.Rectangle | null>(null);

  // Refs for optional Google Maps JS SDK engine
  const googleContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const googleMapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const googlePolygonRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const googleMarkersRef = useRef<any[]>([]);

  const pointsRef = useRef<LatLngPoint[]>(points);
  pointsRef.current = points;

  // Attempt optional Google Maps JS API ONLY when user provides a key; auto-fallback to Leaflet on error
  useEffect(() => {
    if (!effectiveKey) {
      setGoogleReady(false);
      return;
    }

    let cancelled = false;
    loadGoogleMapsScript(effectiveKey, () => {
      if (!cancelled) {
        setGoogleReady(false);
        showToast(
          'Google Maps key could not authenticate — using built-in HD Satellite Map.',
          'info'
        );
      }
    })
      .then(() => {
        if (!cancelled) {
          setGoogleReady(true);
          setShowKeyEditor(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGoogleReady(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [effectiveKey, showToast]);

  // ============================================================================
  // ENGINE A: Built-in Live HD Satellite Map (Leaflet + Esri + CARTO Retina Labels)
  // ============================================================================
  useEffect(() => {
    if (googleReady || !leafletContainerRef.current) return;

    const initialCenter = pointsRef.current[0] ?? DEFAULT_INDIA_CENTER;
    const initialZoom = pointsRef.current.length > 0 ? 17 : 16;
    const map = L.map(leafletContainerRef.current, {
      center: [initialCenter.lat, initialCenter.lng],
      zoom: initialZoom,
      minZoom: 5,
      maxZoom: 20,
      zoomControl: false,
      zoomAnimation: true,
    });

    L.control.scale({ imperial: true, metric: true, position: 'bottomright' }).addTo(map);

    leafletMapRef.current = map;
    setZoomLevel(initialZoom);

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom());
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      const nextPt: LatLngPoint = {
        lat: Number(e.latlng.lat.toFixed(7)),
        lng: Number(e.latlng.lng.toFixed(7)),
      };
      onPointsChange([...pointsRef.current, nextPt]);
    });

    return () => {
      leafletMarkersRef.current.forEach((m) => m.remove());
      leafletMarkersRef.current = [];
      leafletPolygonRef.current?.remove();
      leafletPolygonRef.current = null;
      leafletPlaceMarkerRef.current?.remove();
      leafletPlaceMarkerRef.current = null;
      leafletVillageBoxRef.current?.remove();
      leafletVillageBoxRef.current = null;
      leafletLayersRef.current.forEach((l) => l.remove());
      leafletLayersRef.current = [];
      map.remove();
      leafletMapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleReady]);

  // Update Leaflet tile layers with maxNativeZoom so zooming up to 20x NEVER shows "Map data not yet available"
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || googleReady) return;

    leafletLayersRef.current.forEach((layer) => map.removeLayer(layer));
    leafletLayersRef.current = [];

    const nextLayers: L.Layer[] = [];

    if (mapLayer === 'clarity') {
      // Esri Clarity HD imagery + crisp Retina village labels
      nextLayers.push(
        L.tileLayer(
          'https://clarity.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          {
            attribution: 'Clarity HD © Esri',
            maxNativeZoom: 17,
            maxZoom: 20,
            errorTileUrl: TRANSPARENT_TILE,
            keepBuffer: 4,
          }
        ),
        L.tileLayer(
          'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png',
          {
            subdomains: 'abcd',
            attribution: 'Places © OpenStreetMap & CARTO',
            maxNativeZoom: 18,
            maxZoom: 20,
            detectRetina: true,
            errorTileUrl: TRANSPARENT_TILE,
            opacity: 0.95,
            zIndex: 5,
          }
        )
      );
    } else if (mapLayer === 'satellite' || mapLayer === 'hybrid') {
      // maxNativeZoom: 17 guarantees no "Map data not yet available" tiles in rural Tamil Nadu villages
      nextLayers.push(
        L.tileLayer(
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          {
            attribution: 'Satellite © Esri',
            maxNativeZoom: 17,
            maxZoom: 20,
            errorTileUrl: TRANSPARENT_TILE,
            keepBuffer: 4,
          }
        )
      );

      if (mapLayer === 'hybrid') {
        nextLayers.push(
          L.tileLayer(
            'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png',
            {
              subdomains: 'abcd',
              attribution: 'Places © OpenStreetMap & CARTO',
              maxNativeZoom: 18,
              maxZoom: 20,
              detectRetina: true,
              errorTileUrl: TRANSPARENT_TILE,
              opacity: 0.96,
              zIndex: 5,
            }
          )
        );
      }
    } else if (mapLayer === 'terrain') {
      nextLayers.push(
        L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenTopoMap',
          maxNativeZoom: 16,
          maxZoom: 20,
          errorTileUrl: TRANSPARENT_TILE,
        })
      );
    } else {
      nextLayers.push(
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxNativeZoom: 19,
          maxZoom: 20,
          errorTileUrl: TRANSPARENT_TILE,
        })
      );
    }

    nextLayers.forEach((l) => l.addTo(map));
    leafletLayersRef.current = nextLayers;
  }, [mapLayer, googleReady]);

  // Sync Leaflet draggable corner pins & polygon
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || googleReady) return;

    leafletMarkersRef.current.forEach((m) => m.remove());
    leafletMarkersRef.current = [];

    leafletMarkersRef.current = points.map((pt, idx) => {
      const icon = L.divIcon({
        className: 'fc-map-pin',
        html: `<div style="width:24px;height:24px;border-radius:9999px;background:#15803D;color:#fff;border:2.5px solid #EAB308;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-shadow:0 2px 6px rgba(0,0,0,0.45);cursor:grab;">${idx + 1}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([pt.lat, pt.lng], {
        icon,
        draggable: true,
        title: `Corner ${idx + 1} (Drag to adjust)`,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        const updated = [...pointsRef.current];
        updated[idx] = {
          lat: Number(pos.lat.toFixed(7)),
          lng: Number(pos.lng.toFixed(7)),
        };
        onPointsChange(updated);
      });

      return marker;
    });

    if (leafletPolygonRef.current) {
      leafletPolygonRef.current.remove();
      leafletPolygonRef.current = null;
    }

    if (points.length >= 2) {
      leafletPolygonRef.current = L.polygon(
        points.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: '#EAB308',
          weight: 3,
          opacity: 0.95,
          fillColor: '#15803D',
          fillOpacity: points.length >= 3 ? 0.32 : 0,
        }
      ).addTo(map);
    }
  }, [points, googleReady, onPointsChange]);

  // ============================================================================
  // ENGINE B: Optional Google Maps JS SDK (when user supplies valid API key)
  // ============================================================================
  useEffect(() => {
    if (!googleReady || !googleContainerRef.current || !window.google?.maps) {
      return;
    }

    const gmaps = window.google.maps;
    const center = pointsRef.current[0] ?? DEFAULT_INDIA_CENTER;

    const gMapType = mapLayer === 'clarity' ? 'hybrid' : mapLayer;
    const map = new gmaps.Map(googleContainerRef.current, {
      center,
      zoom: pointsRef.current.length > 0 ? 17 : 16,
      maxZoom: 20,
      mapTypeId: gMapType,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      rotateControl: true,
      tilt: 0,
      gestureHandling: 'greedy',
    });

    googleMapRef.current = map;

    const zoomListener = map.addListener('zoom_changed', () => {
      setZoomLevel(map.getZoom() ?? 16);
    });

    const clickListener = map.addListener(
      'click',
      (event: { latLng?: { lat: () => number; lng: () => number } }) => {
        if (!event.latLng) return;
        const nextPoint: LatLngPoint = {
          lat: Number(event.latLng.lat().toFixed(7)),
          lng: Number(event.latLng.lng().toFixed(7)),
        };
        onPointsChange([...pointsRef.current, nextPoint]);
      }
    );

    if (searchInputRef.current && gmaps.places?.Autocomplete) {
      const autocomplete = new gmaps.places.Autocomplete(searchInputRef.current, {
        fields: ['geometry', 'name', 'formatted_address'],
        componentRestrictions: { country: 'in' },
      });
      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (place.geometry?.location) {
          map.panTo(place.geometry.location);
          map.setZoom(17);
        }
      });
    }

    return () => {
      gmaps.event.removeListener(clickListener);
      gmaps.event.removeListener(zoomListener);
      googleMarkersRef.current.forEach((m) => m.setMap(null));
      googleMarkersRef.current = [];
      if (googlePolygonRef.current) {
        googlePolygonRef.current.setMap(null);
        googlePolygonRef.current = null;
      }
      googleMapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleReady]);

  useEffect(() => {
    if (googleReady && googleMapRef.current) {
      googleMapRef.current.setMapTypeId(mapLayer === 'clarity' ? 'hybrid' : mapLayer);
    }
  }, [mapLayer, googleReady]);

  useEffect(() => {
    const map = googleMapRef.current;
    const gmaps = window.google?.maps;
    if (!googleReady || !map || !gmaps) return;

    googleMarkersRef.current.forEach((m) => m.setMap(null));
    googleMarkersRef.current = [];

    googleMarkersRef.current = points.map((pt, idx) => {
      const marker = new gmaps.Marker({
        position: pt,
        map,
        draggable: true,
        label: {
          text: String(idx + 1),
          color: '#FFFFFF',
          fontWeight: 'bold',
          fontSize: '12px',
        },
        icon: {
          path: gmaps.SymbolPath.CIRCLE,
          scale: 11,
          fillColor: '#15803D',
          fillOpacity: 1,
          strokeColor: '#EAB308',
          strokeWeight: 2.5,
        },
        title: `Corner ${idx + 1} (Drag to adjust)`,
      });

      marker.addListener(
        'dragend',
        (event: { latLng?: { lat: () => number; lng: () => number } }) => {
          if (!event.latLng) return;
          const updated = [...pointsRef.current];
          updated[idx] = {
            lat: Number(event.latLng.lat().toFixed(7)),
            lng: Number(event.latLng.lng().toFixed(7)),
          };
          onPointsChange(updated);
        }
      );

      return marker;
    });

    if (googlePolygonRef.current) {
      googlePolygonRef.current.setMap(null);
      googlePolygonRef.current = null;
    }

    if (points.length >= 2) {
      googlePolygonRef.current = new gmaps.Polygon({
        paths: points,
        strokeColor: '#EAB308',
        strokeOpacity: 0.95,
        strokeWeight: 3,
        fillColor: '#15803D',
        fillOpacity: points.length >= 3 ? 0.32 : 0,
        clickable: false,
        map,
      });
    }
  }, [points, googleReady, onPointsChange]);

  // ============================================================================
  // Shared Helpers (Fly/Zoom, TN Districts & Places, Search, GPS, Area)
  // ============================================================================
  // Live debounced Village Panchayat autocomplete while typing
  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      return;
    }

    // Show instant local TN matches immediately
    const instantLocal = searchLocalTamilNaduPlaces(
      trimmed,
      selectedDistrictId
    );
    if (instantLocal.length > 0) {
      setSearchResults(instantLocal);
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const results = await searchTamilNaduVillages(
          trimmed,
          searchInDistrictOnly ? selectedDistrict.name : undefined,
          selectedDistrictId
        );
        if (!cancelled) {
          setSearchResults(results);
        }
      } catch {
        // Keep instantLocal results if offline
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchText, searchInDistrictOnly, selectedDistrict.name, selectedDistrictId]);

  const flyMapTo = useCallback(
    (
      pt: LatLngPoint,
      zoom = 16,
      placeLabel?: string,
      boundingBox?: [number, number, number, number]
    ) => {
      if (googleReady && googleMapRef.current) {
        googleMapRef.current.panTo(pt);
        googleMapRef.current.setZoom(zoom);
      } else if (leafletMapRef.current) {
        leafletVillageBoxRef.current?.remove();
        leafletVillageBoxRef.current = null;

        if (boundingBox) {
          const [south, north, west, east] = boundingBox;
          const bounds = L.latLngBounds([south, west], [north, east]);
          leafletVillageBoxRef.current = L.rectangle(bounds, {
            color: '#38BDF8',
            weight: 2,
            dashArray: '6 5',
            fillColor: '#38BDF8',
            fillOpacity: 0.08,
            interactive: false,
          }).addTo(leafletMapRef.current);
          leafletMapRef.current.flyToBounds(bounds, {
            padding: [40, 40],
            maxZoom: 16,
            duration: 0.9,
          });
        } else {
          leafletMapRef.current.flyTo([pt.lat, pt.lng], zoom, {
            duration: 0.9,
            easeLinearity: 0.25,
          });
        }

        if (placeLabel) {
          leafletPlaceMarkerRef.current?.remove();
          leafletPlaceMarkerRef.current = L.circleMarker([pt.lat, pt.lng], {
            radius: 7,
            color: '#FFFFFF',
            weight: 2,
            fillColor: '#EAB308',
            fillOpacity: 0.95,
          })
            .bindTooltip(placeLabel, {
              permanent: true,
              direction: 'top',
              offset: [0, -8],
            })
            .addTo(leafletMapRef.current);
        }
      }
      if (placeLabel) setActivePlaceName(placeLabel);
    },
    [googleReady]
  );

  const handleSelectDistrict = (districtId: string) => {
    setSelectedDistrictId(districtId);
    const dist = TAMIL_NADU_DISTRICTS.find((d) => d.id === districtId);
    if (!dist) return;
    setSearchResults([]);
    flyMapTo(
      { lat: dist.lat, lng: dist.lng },
      14,
      `${dist.name} (${dist.tamilName})`
    );
    showToast(`Visiting ${dist.name} District`);
  };

  const handleVisitPlace = (place: TamilNaduPlace) => {
    setSearchResults([]);
    flyMapTo(
      { lat: place.lat, lng: place.lng },
      16,
      `${place.name}, ${selectedDistrict.name}`
    );
  };

  const handleSetZoom = (targetZoom: number) => {
    const clamped = Math.max(5, Math.min(20, targetZoom));
    if (googleReady && googleMapRef.current) {
      googleMapRef.current.setZoom(clamped);
    } else if (leafletMapRef.current) {
      leafletMapRef.current.setZoom(clamped);
    }
  };

  const handleFitField = () => {
    if (points.length === 0) return;
    if (googleReady && googleMapRef.current && window.google?.maps) {
      const bounds = new window.google.maps.LatLngBounds();
      points.forEach((p) => bounds.extend(p));
      googleMapRef.current.fitBounds(bounds);
    } else if (leafletMapRef.current) {
      const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
      leafletMapRef.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 18 });
    }
  };

  const measurements = useMemo(() => {
    if (points.length < 2) return null;

    let areaSqM = 0;
    if (points.length >= 3) {
      if (googleReady && window.google?.maps?.geometry?.spherical) {
        const path = points.map(
          (p) => new window.google.maps.LatLng(p.lat, p.lng)
        );
        areaSqM = window.google.maps.geometry.spherical.computeArea(path);
      } else {
        areaSqM = computeGeodesicPolygonAreaSqMeters(points);
      }
    }

    const perimeterMeters = computePolygonPerimeterMeters(points);
    const converted = convertLandArea(areaSqM, 'sqm');

    return {
      areaSqM,
      perimeterMeters,
      perimeterFeet: perimeterMeters * 3.28084,
      converted,
    };
  }, [points, googleReady]);

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = apiKeyDraft.trim();
    updateSettings({ googleMapsApiKey: cleaned });
    if (cleaned) {
      showToast('Connecting Google Maps API key...');
    } else {
      setGoogleReady(false);
      setShowKeyEditor(false);
      showToast('Switched to built-in free HD Satellite Map', 'info');
    }
  };

  const handleSelectPlaceResult = async (place: VillageSearchResult) => {
    setSearchResults([]);
    setSearchingPlace(true);
    const resolved = await resolveVillageCoordinates(place);
    setSearchingPlace(false);

    if (resolved.districtId) {
      setSelectedDistrictId(resolved.districtId);
    }

    const label = `${resolved.name}`;
    flyMapTo(
      { lat: resolved.lat, lng: resolved.lng },
      16,
      label,
      resolved.boundingBox
    );
    showToast(`Moved to ${label}`);
  };

  const handleSearchLocation = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const query = searchText.trim();
      if (!query) return;

      if (googleReady && window.google?.maps && googleMapRef.current) {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode(
          { address: `${query}, Tamil Nadu, India`, region: 'IN' },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (results: any, status: string) => {
            if (status === 'OK' && results?.[0]?.geometry?.location) {
              googleMapRef.current.panTo(results[0].geometry.location);
              googleMapRef.current.setZoom(16);
            } else {
              showToast('Village Panchayat not found. Try another spelling or PIN code.', 'error');
            }
          }
        );
        return;
      }

      setSearchingPlace(true);
      try {
        const results = await searchTamilNaduVillages(
          query,
          searchInDistrictOnly ? selectedDistrict.name : undefined,
          selectedDistrictId
        );

        if (results.length > 0) {
          setSearchResults(results);
          const first = await resolveVillageCoordinates(results[0]);
          if (first.districtId) setSelectedDistrictId(first.districtId);
          flyMapTo(
            { lat: first.lat, lng: first.lng },
            16,
            first.name,
            first.boundingBox
          );
          showToast(`Found ${first.name}`);
        } else {
          setSearchResults([]);
          showToast(
            'Village Panchayat not found. Try village name, PIN code (6xxxxx), or uncheck district filter.',
            'error'
          );
        }
      } catch {
        showToast('Could not search village right now.', 'error');
      } finally {
        setSearchingPlace(false);
      }
    },
    [
      searchText,
      googleReady,
      searchInDistrictOnly,
      selectedDistrict.name,
      selectedDistrictId,
      flyMapTo,
      showToast,
    ]
  );

  const handleCenterGps = (dropCornerPin = false) => {
    if (!navigator.geolocation) {
      showToast('GPS location is not supported in this browser.', 'error');
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingGps(false);
        const pt: LatLngPoint = {
          lat: Number(pos.coords.latitude.toFixed(7)),
          lng: Number(pos.coords.longitude.toFixed(7)),
        };
        flyMapTo(pt, 17, 'My GPS Farm Location');
        if (dropCornerPin) {
          onPointsChange([...pointsRef.current, pt]);
          showToast(`GPS Corner ${pointsRef.current.length + 1} added`);
        } else {
          showToast('Centered map on your GPS location');
        }
      },
      () => {
        setLocatingGps(false);
        showToast('Could not access GPS. Please allow location permission.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleLoadSamplePolygon = () => {
    onPointsChange(SAMPLE_FARM_POLYGON);
    flyMapTo(SAMPLE_FARM_POLYGON[0], 17, 'Thanjavur Sample Farm');
    showToast('Loaded sample farm boundary');
  };

  const handleUndo = () => {
    if (points.length === 0) return;
    onPointsChange(points.slice(0, -1));
  };

  const handleClear = () => {
    onPointsChange([]);
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar + Tamil Nadu All 38 Districts Explorer */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950 text-[#15803D] dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Satellite className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Tamil Nadu HD Satellite & Village Map
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Visit any of the 38 Tamil Nadu districts, taluks & villages with crisp
                HD zooming up to 20x.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {googleReady
                  ? 'Google Maps API Active'
                  : 'HD Satellite + TN Places Ready'}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setShowKeyEditor((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>
                {googleReady ? 'Google Key Settings' : 'Google API Key (Optional)'}
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible Optional Google Maps API Key Form */}
        {showKeyEditor && (
          <form
            onSubmit={handleSaveApiKey}
            className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 p-3.5 space-y-2.5"
          >
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="password"
                value={apiKeyDraft}
                onChange={(e) => setApiKeyDraft(e.target.value)}
                placeholder="Optional: Paste Google Maps JavaScript API Key (AIza...)"
                className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3.5 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-semibold shrink-0"
              >
                {apiKeyDraft.trim() ? 'Save Key' : 'Use Built-in Map'}
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Built-in Satellite Map works automatically without any key.
            </p>
          </form>
        )}

        {/* Tamil Nadu 38 Districts + Taluk/Town Quick Visit */}
        <div className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-800 p-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white">
                Visit Tamil Nadu District ({TAMIL_NADU_DISTRICTS.length} Districts)
              </span>
            </div>

            <select
              value={selectedDistrictId}
              onChange={(e) => handleSelectDistrict(e.target.value)}
              aria-label="Select Tamil Nadu District"
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
            >
              {TAMIL_NADU_DISTRICTS.map((dist) => (
                <option key={dist.id} value={dist.id}>
                  {dist.name} ({dist.tamilName})
                </option>
              ))}
            </select>
          </div>

          {/* Places in Selected District */}
          <div className="flex flex-wrap gap-1.5">
            {selectedDistrict.places.map((place) => {
              const isActive = activePlaceName.startsWith(place.name);
              return (
                <button
                  key={place.name}
                  type="button"
                  onClick={() => handleVisitPlace(place)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#15803D] text-white shadow-xs'
                      : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-[#15803D] hover:text-[#15803D]'
                  }`}
                >
                  <MapPin className="w-3 h-3" />
                  <span>{place.name}</span>
                  {place.kind === 'Agri Hub' && !isActive && (
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400">
                      • Agri
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split: Satellite Map Canvas + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Map & Controls */}
        <div className="lg:col-span-7 space-y-3">
          {/* Search + Map Layer Bar */}
          <div className="relative space-y-2">
            <div className="flex flex-col xl:flex-row gap-2.5">
              <form onSubmit={handleSearchLocation} className="flex-1 flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search Village Panchayat, Block, or TN PIN (e.g., Kattur, Thiruppanandal, 613001)..."
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 pl-9 pr-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searchingPlace}
                  className="px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {searchingPlace ? '...' : 'Find Village'}
                </button>
              </form>

              {/* Layer Selector */}
              <div className="inline-flex flex-wrap items-center rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-1 self-start">
                <Layers className="w-4 h-4 text-gray-400 mx-1.5" />
                {(
                  [
                    { id: 'hybrid', label: 'Hybrid' },
                    { id: 'clarity', label: 'Clarity HD' },
                    { id: 'satellite', label: 'Satellite' },
                    { id: 'roadmap', label: 'Roads' },
                    { id: 'terrain', label: 'Terrain' },
                  ] as Array<{ id: MapLayerType; label: string }>
                ).map((layer) => (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setMapLayer(layer.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      mapLayer === layer.id
                        ? 'bg-[#15803D] text-white'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    {layer.label}
                  </button>
                ))}
              </div>
            </div>

            {/* District Scope Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-400">
              <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={searchInDistrictOnly}
                  onChange={(e) => setSearchInDistrictOnly(e.target.checked)}
                  className="rounded accent-[#15803D]"
                />
                <span>
                  Limit village search to <strong>{selectedDistrict.name}</strong> District only
                </span>
              </label>
              <span>Supports Village Panchayat names, Blocks & 6-digit TN PIN codes</span>
            </div>

            {/* Multiple Village Panchayat Search Results Dropdown */}
            {searchResults.length > 0 && (
              <div className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-lg divide-y divide-gray-100 dark:divide-gray-800 max-h-60 overflow-y-auto">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPlaceResult(item)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-[#DCFCE7]/50 dark:hover:bg-emerald-950/40 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <MapPin className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                      {item.badge}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Map Viewport */}
          <div className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-emerald-950/20 dark:bg-gray-900 h-[390px] sm:h-[460px] shadow-xs">
            {googleReady ? (
              <div ref={googleContainerRef} className="w-full h-full" />
            ) : (
              <div ref={leafletContainerRef} className="w-full h-full z-0" />
            )}

            {/* HD Zoom Preset & +/- Controls */}
            <div className="absolute top-3 right-3 z-[400] flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => handleSetZoom(zoomLevel + 1)}
                className="w-9 h-9 rounded-xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 shadow-md flex items-center justify-center text-gray-800 dark:text-gray-100 hover:bg-[#DCFCE7]"
                title="Zoom In"
                aria-label="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleSetZoom(zoomLevel - 1)}
                className="w-9 h-9 rounded-xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 shadow-md flex items-center justify-center text-gray-800 dark:text-gray-100 hover:bg-[#DCFCE7]"
                title="Zoom Out"
                aria-label="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleSetZoom(17)}
                className="px-1.5 py-1 rounded-lg bg-[#15803D] text-white shadow-md text-[10px] font-bold hover:bg-[#14532D]"
                title="HD Farmland View (17x)"
              >
                HD
              </button>
              <button
                type="button"
                onClick={() => handleSetZoom(19)}
                className="px-1.5 py-1 rounded-lg bg-amber-500 text-gray-950 shadow-md text-[10px] font-extrabold hover:bg-amber-400"
                title="Close Farm Bund Zoom (19x)"
              >
                19x
              </button>
              {points.length >= 2 && (
                <button
                  type="button"
                  onClick={handleFitField}
                  className="w-9 h-9 rounded-xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 shadow-md flex items-center justify-center text-[#15803D] dark:text-emerald-400 hover:bg-[#DCFCE7]"
                  title="Fit Field Boundary"
                  aria-label="Fit Field Boundary"
                >
                  <Focus className="w-4 h-4" />
                </button>
              )}
              <div className="text-[10px] font-bold text-center px-1.5 py-0.5 rounded-md bg-black/75 text-white">
                {zoomLevel}x
              </div>
            </div>

            {/* Active Place Pill */}
            {activePlaceName && (
              <div className="pointer-events-none absolute top-3 left-3 z-[400] bg-white/92 dark:bg-gray-900/92 text-gray-900 dark:text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm border border-gray-200 dark:border-gray-700 max-w-[72%] truncate">
                📍 {activePlaceName}
              </div>
            )}

            {/* Floating Map Hint */}
            <div className="pointer-events-none absolute bottom-3 left-3 z-[400] bg-black/75 text-white text-xs font-medium px-3 py-1.5 rounded-full backdrop-blur-xs">
              Tap map to drop corner pins • Drag pins to adjust
            </div>
          </div>

          {/* Drawing Action Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCenterGps(false)}
              disabled={locatingGps}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-[#15803D] text-xs sm:text-sm font-semibold text-gray-800 dark:text-gray-200"
            >
              <LocateFixed className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
              <span>{locatingGps ? 'Locating...' : 'My Location'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCenterGps(true)}
              disabled={locatingGps}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DCFCE7] hover:bg-emerald-200/80 text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs sm:text-sm font-bold"
              title="Walk to a field corner and tap to drop a GPS boundary point"
            >
              <MapPin className="w-4 h-4" />
              <span>Mark GPS Corner</span>
            </button>

            <button
              type="button"
              onClick={handleLoadSamplePolygon}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50/70 text-[#14532D] dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-semibold"
            >
              <Sparkles className="w-4 h-4" />
              <span>Sample Plot</span>
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={points.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 disabled:opacity-40"
            >
              <Undo2 className="w-4 h-4" />
              <span>Undo</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={points.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs sm:text-sm font-semibold text-red-600 dark:text-red-400 disabled:opacity-40"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Right: Measured Area Results */}
        <div className="lg:col-span-5 space-y-4">
          {!measurements || points.length < 3 ? (
            <EmptyResultState
              title={`Boundary Points: ${points.length} / 3+ needed`}
              message="Visit any Tamil Nadu district or village above, zoom in clearly (HD / 19x), and tap 3+ corners around your field to compute Acres, Cents, and Kuzhi."
            />
          ) : (
            <>
              <HeroResult
                label="Measured Satellite Field Area"
                value={`${formatNumber(measurements.converted.acre, 3)} Acres`}
                subtitle={`${formatNumber(measurements.converted.cent, 2)} Cents • ${formatNumber(measurements.converted.hectare, 4)} Hectares`}
              />

              <div className="grid grid-cols-2 gap-3">
                <ResultStat
                  label="Perimeter"
                  value={`${formatNumber(measurements.perimeterMeters, 1)} m`}
                  subtext={`${formatNumber(measurements.perimeterFeet, 0)} Feet`}
                  highlight="yellow"
                />
                <ResultStat
                  label="Boundary Corners"
                  value={`${points.length} Points`}
                  subtext="Drag markers to refine"
                  highlight="green"
                />
              </div>

              {/* All Units Breakdown */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
                  <span>Area in All Land Units</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {LAND_UNITS.map((u) => (
                    <div
                      key={u.id}
                      className="rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 p-2.5"
                    >
                      <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block">
                        {u.name}
                      </span>
                      <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                        {formatNumber(
                          measurements.converted[u.id as LandUnit],
                          u.id === 'sqft' || u.id === 'sqm' ? 1 : 3
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Add directly to Multi-Plot or Unit Converter */}
                <div className="pt-2 border-t border-gray-100 dark:border-gray-800 space-y-2.5">
                  <input
                    type="text"
                    value={plotLabel}
                    onChange={(e) => setPlotLabel(e.target.value)}
                    placeholder="Plot name (e.g., North Paddy Field)"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onAddPlotToList(
                          plotLabel.trim() || 'Satellite Plot',
                          measurements.converted.acre
                        )
                      }
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add to Plot List</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUseInConverter(measurements.converted.acre)}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#DCFCE7] hover:bg-emerald-200/80 text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs sm:text-sm font-bold transition-colors"
                    >
                      <span>Open in Converter</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Coordinates List */}
          {points.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Corner Coordinates ({points.length})
                </h3>
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Clear All
                </button>
              </div>
              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                {points.map((pt, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-800/60"
                  >
                    <span className="font-bold text-[#15803D] dark:text-emerald-400">
                      Pin #{idx + 1}
                    </span>
                    <span className="font-mono text-gray-600 dark:text-gray-300">
                      {pt.lat.toFixed(6)}, {pt.lng.toFixed(6)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onPointsChange(points.filter((_, i) => i !== idx))
                      }
                      className="text-gray-400 hover:text-red-600"
                      aria-label={`Remove pin ${idx + 1}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
