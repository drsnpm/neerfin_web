export interface CurrentLocation {
  latitude: number;
  longitude: number;
  fullAddress: string;
  city: string;
  postalCode: string;
}

export async function getCurrentLocation(): Promise<CurrentLocation> {
  if (!navigator.geolocation) {
    throw new Error("Location is not supported by this browser.");
  }

  const position = await new Promise<GeolocationPosition>(
    (resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        resolve,
        () => reject(
          new Error("Please allow location permission.")
        ),
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 60000,
        }
      );
    }
  );

  const { latitude, longitude } = position.coords;

  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
    {
      headers: {
        "Accept-Language": "en",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Unable to find your current address.");
  }

  const data = await response.json();

  const address = data.address ?? {};

  const city =
    address.city ||
    address.town ||
    address.village ||
    address.municipality ||
    address.county ||
    "";

  const postalCode = address.postcode?.replace(/\s/g, "") ?? "";

  if (!postalCode || !/^[1-9][0-9]{5}$/.test(postalCode)) {
    throw new Error(
      "Unable to identify a valid PIN code. Please enter it manually."
    );
  }

  if (!city) {
    throw new Error(
      "Unable to identify your city. Please enter it manually."
    );
  }

  return {
    latitude,
    longitude,
    fullAddress: data.display_name,
    city,
    postalCode,
  };
}