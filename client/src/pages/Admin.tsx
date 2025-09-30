import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { firebaseAuth, firebaseDb } from '../lib/firebase';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { firebaseStorage } from '../lib/firebase';

const PageContainer = styled.div`
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.lightGray};
  padding: ${({ theme }) => theme.spacing['2xl']} 0;
`;

const Content = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.md};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};
`;

const Title = styled.h1`
  font-size: ${({ theme }) => theme.fontSizes['3xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.dark};
`;

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
`;

const Button = styled(Link)`
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  text-decoration: none;
  color: ${({ theme }) => theme.colors.white};
  background-color: ${({ theme }) => theme.colors.primary};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`;

const PrimaryButton = styled.button`
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: none;
  color: ${({ theme }) => theme.colors.white};
  background-color: ${({ theme }) => theme.colors.primary};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  cursor: pointer;
`;

const SecondaryButton = styled.button`
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.gray};
  color: ${({ theme }) => theme.colors.dark};
  background-color: ${({ theme }) => theme.colors.white};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  cursor: pointer;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
`;

const Card = styled.div`
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.md};
  overflow: hidden;
`;

const CardImage = styled.div`
  position: relative;
  height: 180px;
  background-color: ${({ theme }) => theme.colors.lightGray};
  overflow: hidden;
`;

const Img = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const CardBody = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
`;

const CardTitle = styled.h3`
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const Meta = styled.div`
  color: ${({ theme }) => theme.colors.gray};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const Form = styled.form`
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.md};
  padding: ${({ theme }) => theme.spacing.lg};
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const Label = styled.label`
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`;

const Input = styled.input`
  padding: ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.gray};
  border-radius: ${({ theme }) => theme.borderRadius.md};
`;

const Select = styled.select`
  padding: ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.gray};
  border-radius: ${({ theme }) => theme.borderRadius.md};
`;

const ActionsRow = styled.div`
  grid-column: 1 / -1;
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  justify-content: flex-end;
`;

type AdminCar = {
  _id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  bodyType: string;
  availability: string;
  images?: Array<{ url: string; isPrimary: boolean; alt?: string }>;
};

const Admin: React.FC = () => {
  const [cars, setCars] = useState<AdminCar[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [files, setFiles] = useState<FileList | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [currentImages, setCurrentImages] = useState<Array<{ url: string; isPrimary: boolean }>>([]);
  const [form, setForm] = useState({
    make: '',
    model: '',
    year: '',
    price: '',
    mileage: '',
    bodyType: 'Sedan',
    availability: 'Available',
    condition: 'Excellent',
    description: ''
  });

  const primaryImageOf = (car: AdminCar): string | undefined => {
    if (!car.images || car.images.length === 0) return undefined;
    return (car.images.find((i) => i.isPrimary)?.url || car.images[0]?.url) as string | undefined;
  };

  useEffect(() => {
    const unsub = firebaseAuth.onAuthStateChanged((u) => {
      const vendorEmail = process.env.REACT_APP_VENDOR_EMAIL || '';
      const bypass = localStorage.getItem('vendorBypass') === '1';
      setAuthorized(Boolean(bypass || (u && vendorEmail && u.email === vendorEmail)));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const qRef = query(collection(firebaseDb, 'cars'), orderBy('listedDate', 'desc'));
        const snap = await getDocs(qRef);
        const docs = snap.docs.map((d) => ({ _id: d.id, ...(d.data() as any) })) as AdminCar[];
        setCars(docs);
      } catch (e) {
        // Fallback mock when Firestore not reachable
        setCars([
          {
            _id: 'mock-1',
            make: 'Toyota',
            model: 'Camry',
            year: 2020,
            price: 21000,
            mileage: 27000,
            bodyType: 'Sedan',
            availability: 'Available',
            images: [
              { url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200', isPrimary: true }
            ]
          },
          {
            _id: 'mock-2',
            make: 'Honda',
            model: 'CR-V',
            year: 2019,
            price: 23500,
            mileage: 40000,
            bodyType: 'SUV',
            availability: 'Reserved',
            images: [
              { url: 'https://images.unsplash.com/photo-1552519507-5c0185d9af83?w=1200', isPrimary: true }
            ]
          },
          {
            _id: 'mock-3',
            make: 'Mercedes-Benz',
            model: 'C300',
            year: 2021,
            price: 38900,
            mileage: 12000,
            bodyType: 'Sedan',
            availability: 'Available',
            images: [
              { url: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=1200', isPrimary: true }
            ]
          }
        ]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const removeCar = async (car: AdminCar) => {
    if (!window.confirm(`Delete ${car.year} ${car.make} ${car.model}?`)) return;
    await deleteDoc(doc(firebaseDb, 'cars', car._id));
    setCars((list) => list.filter((c) => c._id !== car._id));
  };

  const uploadImages = async (): Promise<Array<{ url: string; isPrimary: boolean }>> => {
    if (!files || files.length === 0) return [];
    const uploads: Array<{ url: string; isPrimary: boolean }> = [];
    let index = 0;
    for (const file of Array.from(files)) {
      const fileRef = ref(firebaseStorage, `cars/temp/${Date.now()}-${file.name}`);
      const snap = await uploadBytes(fileRef, file);
      const url = await getDownloadURL(snap.ref);
      uploads.push({ url, isPrimary: index === 0 });
      index += 1;
    }
    return uploads;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const newlyUploaded = await uploadImages();
      let images: Array<{ url: string; isPrimary: boolean }> = [];
      if (editingId) {
        // Merge existing edited list with new uploads (append new uploads at end)
        const base = currentImages.length > 0 ? currentImages : [];
        images = [...base, ...newlyUploaded];
        // Ensure exactly one primary
        if (!images.some((i) => i.isPrimary) && images.length > 0) {
          images = images.map((i, idx) => ({ ...i, isPrimary: idx === 0 }));
        }
      } else {
        images = newlyUploaded;
      }
      const payload: any = {
        make: form.make,
        model: form.model,
        year: Number(form.year),
        price: Number(form.price),
        mileage: Number(form.mileage),
        bodyType: form.bodyType,
        availability: form.availability,
        condition: form.condition,
        description: form.description,
        isActive: true,
        listedDate: serverTimestamp(),
        images
      };

      if (editingId) {
        await updateDoc(doc(firebaseDb, 'cars', editingId), payload);
      } else {
        await addDoc(collection(firebaseDb, 'cars'), payload);
      }

      // Refresh list
      const qRef = query(collection(firebaseDb, 'cars'), orderBy('listedDate', 'desc'));
      const snap = await getDocs(qRef);
      setCars(snap.docs.map((d) => ({ _id: d.id, ...(d.data() as any) })) as AdminCar[]);

      // Reset
      setForm({ make: '', model: '', year: '', price: '', mileage: '', bodyType: 'Sedan', availability: 'Available', condition: 'Excellent', description: '' });
      setFiles(null);
      setEditingId(null);
      setCurrentImages([]);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (car: AdminCar) => {
    setEditingId(car._id);
    setForm({
      make: car.make || '',
      model: car.model || '',
      year: String(car.year || ''),
      price: String(car.price || ''),
      mileage: String(car.mileage || ''),
      bodyType: car.bodyType || 'Sedan',
      availability: car.availability || 'Available',
      condition: 'Excellent',
      description: ''
    });
    setFiles(null);
    setCurrentImages([...(car.images || [])]);
  };

  const setPrimaryImage = (index: number) => {
    setCurrentImages((imgs) => imgs.map((img, i) => ({ ...img, isPrimary: i === index })));
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    setCurrentImages((imgs) => {
      const newImgs = [...imgs];
      const target = index + direction;
      if (target < 0 || target >= newImgs.length) return imgs;
      const tmp = newImgs[index];
      newImgs[index] = newImgs[target];
      newImgs[target] = tmp;
      return newImgs;
    });
  };

  const deleteImageAt = async (index: number) => {
    const img = currentImages[index];
    try {
      await deleteObject(ref(firebaseStorage, img.url));
    } catch {
      // Ignore non-storage URLs or permission issues
    }
    setCurrentImages((imgs) => imgs.filter((_, i) => i !== index));
  };

  return (
    <PageContainer>
      <Content>
        <Header>
          <Title>Vendor Admin</Title>
          <Actions>
            <Button to="#" onClick={(e) => { e.preventDefault(); setEditingId(null); }}>New Vehicle</Button>
            <Button to="#">Orders</Button>
            <Button to="#">Requests</Button>
          </Actions>
        </Header>

        {!authorized && (
          <div style={{ background: '#fff3cd', border: '1px solid #ffeeba', padding: 16, borderRadius: 12, marginBottom: 24 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Restricted</div>
            <div style={{ marginBottom: 12 }}>This page is vendor-only. Sign in with the vendor email to continue.</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <SecondaryButton type="button" onClick={() => { localStorage.setItem('vendorBypass', '1'); setAuthorized(true); }}>
                Dev Bypass (local)
              </SecondaryButton>
            </div>
          </div>
        )}

        {authorized && (
        <Form onSubmit={handleSubmit}>
          <Field>
            <Label>Make</Label>
            <Input name="make" value={form.make} onChange={onChange} placeholder="e.g., Lexus" required />
          </Field>
          <Field>
            <Label>Model</Label>
            <Input name="model" value={form.model} onChange={onChange} placeholder="e.g., RX 350" required />
          </Field>
          <Field>
            <Label>Year</Label>
            <Input name="year" type="number" value={form.year} onChange={onChange} required />
          </Field>
          <Field>
            <Label>Price (USD)</Label>
            <Input name="price" type="number" value={form.price} onChange={onChange} required />
          </Field>
          <Field>
            <Label>Mileage (km)</Label>
            <Input name="mileage" type="number" value={form.mileage} onChange={onChange} required />
          </Field>
          <Field>
            <Label>Body Type</Label>
            <Select name="bodyType" value={form.bodyType} onChange={onChange}>
              <option>Sedan</option>
              <option>SUV</option>
              <option>Hatchback</option>
              <option>Coupe</option>
              <option>Truck</option>
            </Select>
          </Field>
          <Field>
            <Label>Availability</Label>
            <Select name="availability" value={form.availability} onChange={onChange}>
              <option>Available</option>
              <option>Reserved</option>
              <option>Sold</option>
            </Select>
          </Field>
          <Field style={{ gridColumn: '1 / -1' }}>
            <Label>Images</Label>
            <Input type="file" accept="image/*" multiple onChange={(e) => setFiles(e.target.files)} />
            {editingId && currentImages.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginTop: 12 }}>
                {currentImages.map((img, idx) => (
                  <div key={idx} style={{ border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
                    <img src={img.url} alt={`image-${idx}`} style={{ width: '100%', height: 120, objectFit: 'cover' }} />
                    <div style={{ display: 'flex', gap: 6, padding: 8, justifyContent: 'space-between' }}>
                      <SecondaryButton type="button" onClick={() => moveImage(idx, -1)}>◀</SecondaryButton>
                      <SecondaryButton type="button" onClick={() => moveImage(idx, 1)}>▶</SecondaryButton>
                      <SecondaryButton type="button" onClick={() => setPrimaryImage(idx)} style={{ background: img.isPrimary ? '#eef2ff' : undefined }}>Primary</SecondaryButton>
                      <SecondaryButton type="button" onClick={() => deleteImageAt(idx)}>Delete</SecondaryButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Field>
          <ActionsRow>
            {editingId && <SecondaryButton type="button" onClick={() => { setEditingId(null); setForm({ make: '', model: '', year: '', price: '', mileage: '', bodyType: 'Sedan', availability: 'Available', condition: 'Excellent', description: '' }); setFiles(null); }}>Cancel</SecondaryButton>}
            <PrimaryButton type="submit" disabled={saving}>{editingId ? 'Update Vehicle' : 'Add Vehicle'}</PrimaryButton>
          </ActionsRow>
        </Form>
        )}

        <Grid>
          {(loading ? Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardImage />
              <CardBody>
                <CardTitle>Loading...</CardTitle>
                <Meta>—</Meta>
              </CardBody>
            </Card>
          )) : cars.map((car) => (
            <Card key={car._id}>
              <CardImage>
                {primaryImageOf(car) && (
                  <Img src={primaryImageOf(car)} alt={`${car.year} ${car.make} ${car.model}`} loading="lazy" />
                )}
              </CardImage>
              <CardBody>
                <CardTitle>{car.year} {car.make} {car.model}</CardTitle>
                <Meta>
                  ${car.price.toLocaleString()} • {car.bodyType} • {car.mileage.toLocaleString()} km • {car.availability}
                </Meta>
                {authorized && (
                  <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                    <SecondaryButton type="button" onClick={() => startEdit(car)}>Edit</SecondaryButton>
                    <SecondaryButton type="button" onClick={() => removeCar(car)}>Delete</SecondaryButton>
                  </div>
                )}
              </CardBody>
            </Card>
          )))}
        </Grid>
      </Content>
    </PageContainer>
  );
};

export default Admin;


