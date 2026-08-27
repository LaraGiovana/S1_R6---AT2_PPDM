import { useState, useCallback } from 'react';
import * as Location from 'expo-location';

export function useLocation() {
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [hasPermission, setHasPermission] = useState(null);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const granted = status === 'granted';
      setHasPermission(granted);
      if (!granted) {
        setErrorMsg('Permissão de localização negada');
      }
      return granted;
    } catch (error) {
      setErrorMsg('Erro ao solicitar permissão de localização');
      return false;
    }
  };

  const checkLocationPermission = useCallback(async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      const granted = status === 'granted';
      setHasPermission(granted);
      return granted;
    } catch (error) {
      setHasPermission(false);
      return false;
    }
  }, []);

  const checkLocationServices = async () => {
    const isEnabled = await Location.hasServicesEnabledAsync();
    if (!isEnabled) {
      setErrorMsg('O GPS do dispositivo está desligado.');
    }
    return isEnabled;
  };

  const getCurrentLocation = async () => {
    let permitted = hasPermission;

    if (!permitted) {
      permitted = await requestLocationPermission();
      if (!permitted) return null;
    }

    const serviceEnabled = await checkLocationServices();
    if (!serviceEnabled) return null;

    try {
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocation(loc.coords);
      setErrorMsg(null);

      let formattedAddress = null;
      try {
        const addresses = await Location.reverseGeocodeAsync({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });

        if (addresses.length > 0) {
          const item = addresses[0];
          formattedAddress = `${item.street || ''} ${item.streetNumber || ''}, ${item.district || ''} - ${item.city || ''}/${item.region || ''}`;
          setAddress(formattedAddress);
        }
      } catch (geocodeError) {
        setAddress(null);
      }

      return {
        coords: loc.coords,
        address: formattedAddress,
      };
    } catch (error) {
      setErrorMsg('Falha ao obter coordenadas');
      return null;
    }
  };

  return {
    location,
    address,
    errorMsg,
    hasPermission,
    requestLocationPermission,
    checkLocationPermission,
    checkLocationServices,
    getCurrentLocation,
  };
}