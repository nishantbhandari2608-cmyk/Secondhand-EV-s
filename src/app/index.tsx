import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// ELECTRIC LOADER KE PARTS
const LOADER_PARTS = ['Motor', 'Controller', 'Battery Pack', 'Charger', 'Differential', 'Leaf Spring', 'Cabin', 'Chassis', 'Tyre', 'Head Light', 'Seat', 'Key', 'Silencer'];
// PASSENGER VEHICLE KE PARTS
const PASSENGER_PARTS = ['Engine', 'Tyre', 'Battery', 'AC', 'Head Light', 'Seat', 'Mirror', 'RC / Documents', 'Key', 'Silencer', 'Music System', 'Steering'];

const PHOTO_LABELS = ['1. Front', '2. Back', '3. Left Side', '4. Right Side', '5. Engine', '6. Number Plate', '7. RC / Documents', '8. Extra'];
const DOC_LABELS = ['1. Aadhar Front', '2. Aadhar Back', '3. PAN Card', '4. Other Doc'];

export default function App() {
  const [isLogin, setIsLogin] = useState(false);
  const [empId, setEmpId] = useState('');
  const [pass, setPass] = useState('');
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  const [vehicleType, setVehicleType] = useState('Passenger Vehicle');

  const [model, setModel] = useState('');
  const [number, setNumber] = useState('');
  
  const [houseNo, setHouseNo] = useState('');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');

  const [emiAmount, setEmiAmount] = useState('');
  const [totalEmi, setTotalEmi] = useState('');
  const [pendingEmi, setPendingEmi] = useState('');

  const [photos, setPhotos] = useState<string[]>([]);
  const [docPhotos, setDocPhotos] = useState<string[]>([]);
  const [selectedParts, setSelectedParts] = useState<string[]>([]);

  const CURRENT_PARTS = vehicleType === 'Electric Loader' ? LOADER_PARTS : PASSENGER_PARTS;

  useEffect(() => { loadData(); }, []);
  const loadData = async () => {
    const data = await AsyncStorage.getItem('vehicles');
    if (data) setVehicles(JSON.parse(data));
  };
  const saveData = async (data: any[]) => {
    setVehicles(data);
    await AsyncStorage.setItem('vehicles', JSON.stringify(data));
  };

  const login = () => {
    if (!empId || !pass) { Alert.alert('Please enter ID and Password'); return; }
    if (pass !== '1234') { Alert.alert('Wrong Password! Demo Password: 1234'); return; }
    setIsLogin(true);
  };

  const togglePart = (p: string) => {
    if (selectedParts.includes(p)) setSelectedParts(selectedParts.filter(x => x !== p));
    else setSelectedParts([...selectedParts, p]);
  };

  const changeVehicleType = (type: string) => {
    setVehicleType(type);
    setSelectedParts([]);
  };

  const takePhoto = async () => {
    if (photos.length >= 8) { Alert.alert('You can add max 8 vehicle photos'); return; }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.5 });
    if (!res.canceled) setPhotos([...photos, res.assets[0].uri]);
  };
  const pickPhoto = async () => {
    if (photos.length >= 8) { Alert.alert('You can add max 8 vehicle photos'); return; }
    const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.5 });
    if (!res.canceled) setPhotos([...photos, res.assets[0].uri]);
  };
  const removePhoto = (index: number) => setPhotos(photos.filter((_, i) => i !== index));

  const takeDocPhoto = async () => {
    if (docPhotos.length >= 4) { Alert.alert('You can add max 4 documents'); return; }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.5 });
    if (!res.canceled) setDocPhotos([...docPhotos, res.assets[0].uri]);
  };
  const pickDocPhoto = async () => {
    if (docPhotos.length >= 4) { Alert.alert('You can add max 4 documents'); return; }
    const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.5 });
    if (!res.canceled) setDocPhotos([...docPhotos, res.assets[0].uri]);
  };
  const removeDocPhoto = (index: number) => setDocPhotos(docPhotos.filter((_, i) => i !== index));

  const addVehicle = () => {
    if (!model || !number) { Alert.alert('Please enter Model and Number'); return; }
    if (!houseNo || !city || !pincode) { Alert.alert('Please fill House No, City and Pincode'); return; }
    if (photos.length < 8) { Alert.alert(`Please add 8 vehicle photos! Now you have ${photos.length}`); return; }
    if (docPhotos.length < 4) { Alert.alert(`Please add 4 defaulter documents! Now you have ${docPhotos.length}`); return; }
    const fullAddress = `${houseNo}, ${street}, Near ${landmark}, ${city}, ${stateName} - ${pincode}`;
    const newV = { id: Date.now().toString(), vehicleType, model, number, houseNo, street, landmark, city, stateName, pincode, fullAddress, photos, docPhotos, parts: selectedParts.join(', '), empId, date: new Date().toLocaleString(), emiAmount, totalEmi, pendingEmi };
    saveData([newV, ...vehicles]);
    setModel(''); setNumber(''); setHouseNo(''); setStreet(''); setLandmark(''); setCity(''); setStateName(''); setPincode(''); setPhotos([]); setDocPhotos([]); setSelectedParts([]);
    setEmiAmount(''); setTotalEmi(''); setPendingEmi('');
    setVehicleType('Passenger Vehicle');
    Alert.alert('Vehicle Saved Successfully!');
  };

  const deleteVehicle = (id: string) => {
    const updated = vehicles.filter(v => v.id !== id);
    saveData(updated);
  };

  if (!isLogin) {
    return (
      <View style={styles.loginBox}>
        <Text style={styles.logo}>💰 FINANCE TRACKER</Text>
        <Text style={styles.sub}>Employee Login</Text>
        <TextInput style={styles.input} placeholder="Employee ID - Ex: EMP001" value={empId} onChangeText={setEmpId} />
        <TextInput style={styles.input} placeholder="Password" secureTextEntry value={pass} onChangeText={setPass} />
        <TouchableOpacity style={styles.btn} onPress={login}><Text style={styles.btnText}>LOGIN</Text></TouchableOpacity>
        <Text style={{ marginTop: 10, color: '#666', textAlign: 'center' }}>Demo Password: 1234</Text>
      </View>
    );
  }

  const filtered = vehicles.filter(v => v.model.toLowerCase().includes(search.toLowerCase()) || v.number.toLowerCase().includes(search.toLowerCase()) || (v.city || '').toLowerCase().includes(search.toLowerCase()));

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.logo}>💰 FINANCE TRACKER</Text>
      <Text style={styles.sub}>Logged in as: {empId} | Total Vehicles: {filtered.length}</Text>
      <TextInput style={styles.search} placeholder="Search Model / Number / City..." value={search} onChangeText={setSearch} />

      <View style={styles.card}>
        <Text style={styles.title}>+ Add New Vehicle</Text>

        <Text style={styles.title}>🚛 Select Vehicle Type</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity onPress={() => changeVehicleType('Electric Loader')} style={[styles.typeBtn, vehicleType === 'Electric Loader' && styles.typeBtnActive]}>
            <Text style={[styles.typeText, vehicleType === 'Electric Loader' && styles.typeTextActive]}>⚡ Electric Loader</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => changeVehicleType('Passenger Vehicle')} style={[styles.typeBtn, vehicleType === 'Passenger Vehicle' && styles.typeBtnActive]}>
            <Text style={[styles.typeText, vehicleType === 'Passenger Vehicle' && styles.typeTextActive]}>🚗 Passenger Vehicle</Text>
          </TouchableOpacity>
        </View>
        <Text style={{ color: '#666', marginTop: 5 }}>Selected: {vehicleType}</Text>

        <TextInput style={styles.input} placeholder="Model - Ex: Splendor 2021 / E-Rickshaw" value={model} onChangeText={setModel} />
        <TextInput style={styles.input} placeholder="Vehicle Number - Ex: HR 26 AB 1234" value={number} onChangeText={setNumber} />

        <Text style={styles.title}>📍 Full Pickup Address</Text>
        <TextInput style={styles.input} placeholder="House / Plot / Flat No. - Ex: H.No. 123" value={houseNo} onChangeText={setHouseNo} />
        <TextInput style={styles.input} placeholder="Street / Road / Sector - Ex: Sector 14, MG Road" value={street} onChangeText={setStreet} />
        <TextInput style={styles.input} placeholder="Landmark - Ex: Near Hanuman Mandir" value={landmark} onChangeText={setLandmark} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="City - Ex: Gurugram" value={city} onChangeText={setCity} />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="State - Ex: Haryana" value={stateName} onChangeText={setStateName} />
        </View>
        <TextInput style={styles.input} placeholder="Pincode - Ex: 122001" keyboardType="numeric" value={pincode} onChangeText={setPincode} />

        <Text style={styles.title}>💳 EMI & Purchase Details</Text>
        <TextInput style={styles.input} placeholder="EMI Amount - Ex: 3500 / Month" keyboardType="numeric" value={emiAmount} onChangeText={setEmiAmount} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Total EMI - Ex: 24" keyboardType="numeric" value={totalEmi} onChangeText={setTotalEmi} />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Pending EMI - Ex: 10" keyboardType="numeric" value={pendingEmi} onChangeText={setPendingEmi} />
        </View>

        <Text style={styles.title}>❌ Parts Missing - {vehicleType}</Text>
        <Text style={{ color: '#666', marginBottom: 8 }}>Jo parts gaadi me nahi hai, unko tick karo</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {CURRENT_PARTS.map(p => (
            <TouchableOpacity key={p} onPress={() => togglePart(p)} style={[styles.chip, selectedParts.includes(p) && styles.chipActive]}>
              <Text style={{ color: selectedParts.includes(p) ? '#fff' : '#000' }}>{selectedParts.includes(p) ? '✓ ' : ''}{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.title}>📸 Vehicle Photos</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {photos.map((uri, i) => (
            <View key={i} style={{ width: '48%', margin: '1%', position: 'relative' }}>
              <Image source={{ uri }} style={{ width: '100%', height: 110, borderRadius: 10 }} />
              <Text style={styles.photoLabel}>{PHOTO_LABELS[i]}</Text>
              <TouchableOpacity onPress={() => removePhoto(i)} style={styles.removeBtn}><Text style={{ color: '#fff', fontWeight: 'bold' }}>X</Text></TouchableOpacity>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: '#007bff' }]} onPress={takePhoto}><Text style={styles.btnText}>📷 CAMERA</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: '#666' }]} onPress={pickPhoto}><Text style={styles.btnText}>🖼️ GALLERY</Text></TouchableOpacity>
        </View>

        <Text style={styles.title}>📄 Documents of Defaulter</Text>
        <Text style={{ color: '#666', marginBottom: 10 }}>Aadhar Front, Aadhar Back, PAN, Other</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {docPhotos.map((uri, i) => (
            <View key={i} style={{ width: '48%', margin: '1%', position: 'relative' }}>
              <Image source={{ uri }} style={{ width: '100%', height: 110, borderRadius: 10 }} />
              <Text style={styles.photoLabel}>{DOC_LABELS[i]}</Text>
              <TouchableOpacity onPress={() => removeDocPhoto(i)} style={styles.removeBtn}><Text style={{ color: '#fff', fontWeight: 'bold' }}>X</Text></TouchableOpacity>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: '#ff6b00' }]} onPress={takeDocPhoto}><Text style={styles.btnText}>📷 DOC CAMERA</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: '#333' }]} onPress={pickDocPhoto}><Text style={styles.btnText}>🖼️ DOC GALLERY</Text></TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.btn, { marginTop: 15 }]} onPress={addVehicle}><Text style={styles.btnText}>SAVE VEHICLE</Text></TouchableOpacity>
      </View>

      {filtered.map(v => (
        <View key={v.id} style={styles.vCard}>
          <Text style={styles.vModel}>{v.model}</Text>
          <Text>🚛 Type: {v.vehicleType || 'Passenger Vehicle'}</Text>
          <Text>🚘 Number: {v.number}</Text>
          <Text>❌ Parts Missing: {v.parts || 'No parts missing - All OK'}</Text>
          <Text>📍 Address: {v.fullAddress}</Text>
          <View style={styles.emiBox}>
            <Text style={{ fontWeight: 'bold', color: '#b00000' }}>💳 EMI: ₹{v.emiAmount || '0'} / Month</Text>
            <Text>⏳ Pending EMI: {v.pendingEmi || '0'} / {v.totalEmi || '0'} Total</Text>
          </View>
          <Text>👤 Collected By: {v.empId}</Text>
          <Text>🕒 Date: {v.date}</Text>
          <Text style={{ fontWeight: 'bold', marginTop: 10 }}>📸 Vehicle Photos:</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 }}>
            {v.photos?.map((uri: string, i: number) => (
              <Image key={i} source={{ uri }} style={{ width: '48%', height: 100, borderRadius: 8, margin: '1%' }} />
            ))}
          </View>
          <Text style={{ fontWeight: 'bold', marginTop: 10 }}>📄 Defaulter Documents:</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 }}>
            {v.docPhotos?.map((uri: string, i: number) => (
              <Image key={i} source={{ uri }} style={{ width: '48%', height: 100, borderRadius: 8, margin: '1%' }} />
            ))}
          </View>
          <TouchableOpacity style={[styles.btn, { backgroundColor: 'red', marginTop: 10 }]} onPress={() => deleteVehicle(v.id)}><Text style={styles.btnText}>DELETE</Text></TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f2', padding: 15 },
  loginBox: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f2f2f2' },
  logo: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginTop: 20 },
  sub: { textAlign: 'center', color: '#666', marginBottom: 15 },
  search: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 15 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15 },
  title: { fontWeight: 'bold', fontSize: 16, marginBottom: 10, marginTop: 15 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 8, backgroundColor: '#fff', marginTop: 10 },
  btn: { backgroundColor: '#000', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' },
  chip: { borderWidth: 1, borderColor: '#ddd', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, margin: 4 },
  chipActive: { backgroundColor: '#b00000', borderColor: '#b00000' },
  vCard: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10 },
  vModel: { fontSize: 17, fontWeight: 'bold' },
  photoLabel: { position: 'absolute', bottom: 5, left: 5, backgroundColor: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: 11, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
  removeBtn: { position: 'absolute', top: 5, right: 5, backgroundColor: 'red', width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  emiBox: { backgroundColor: '#fff3f3', padding: 10, borderRadius: 8, marginTop: 8, marginBottom: 5 },
  typeBtn: { flex: 1, borderWidth: 1, borderColor: '#ddd', padding: 14, borderRadius: 10, alignItems: 'center', backgroundColor: '#fff' },
  typeBtnActive: { backgroundColor: '#000', borderColor: '#000' },
  typeText: { fontWeight: 'bold', color: '#000' },
  typeTextActive: { color: '#fff' },
});