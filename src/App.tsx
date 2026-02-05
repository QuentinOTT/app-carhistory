// @ts-nocheck - This file is legacy web code, not used with Expo (using Expo Router in app/ folder instead)
import './App.css'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
} from 'react-router-dom'
import { useMemo, useState } from 'react'
import { Home, Car, Wrench, Settings, ChevronLeft, Plus } from 'lucide-react'

type VehicleCategory = 'Personnel' | 'Boulot' | 'Autre'

type MaintenanceItem = {
  id: string
  title: string
  description: string
  date: string
  mileage: string
  status: 'done' | 'upcoming'
}

type Vehicle = {
  id: string
  name: string
  subtitle: string
  plate: string
  category: VehicleCategory
  status: 'En ordre' | 'Révision à prévoir'
  statusColor: 'green' | 'orange'
  purchaseDate: string
  mileage: string
  imageUrl: string
  maintenance: MaintenanceItem[]
}

function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => [
    {
      id: '1',
      name: 'Tesla Model 3',
      subtitle: 'Berline Électrique',
      plate: 'AA-123-BB',
      category: 'Personnel',
      status: 'En ordre',
      statusColor: 'green',
      purchaseDate: '2023-10-12',
      mileage: '45 90 km',
      imageUrl:
        'https://images.pexels.com/photos/799443/pexels-photo-799443.jpeg?auto=compress&cs=tinysrgb&w=1200',
      maintenance: [
        {
          id: 'm1',
          title: 'Vidange complète',
          description: 'Huile moteur + Filtre',
          date: '12 Oct 2023',
          mileage: '42 150 km',
          status: 'done',
        },
        {
          id: 'm2',
          title: 'Changement pneus',
          description: '4 pneus toutes saisons',
          date: '02 Jan 2024',
          mileage: '44 020 km',
          status: 'done',
        },
      ],
    },
  ])

  const activeVehiclesCount = vehicles.length
  const revisionsCount = useMemo(
    () => vehicles.filter((v) => v.status === 'Révision à prévoir').length,
    [vehicles],
  )

  return (
    <BrowserRouter>
      <div className="app-root">
        <div className="app-shell">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  vehicles={vehicles}
                  activeCount={activeVehiclesCount}
                  revisionCount={revisionsCount}
                />
              }
            />
            <Route
              path="/ajouter"
              element={<AddVehiclePage onAddVehicle={setVehicles} />}
            />
            <Route
              path="/vehicule/:id"
              element={<VehicleDetailsPage vehicles={vehicles} onVehiclesUpdate={setVehicles} />}
            />
          </Routes>
          <BottomNav />
        </div>
      </div>
    </BrowserRouter>
  )
}

type HomePageProps = {
  vehicles: Vehicle[]
  activeCount: number
  revisionCount: number
}

function HomePage({ vehicles, activeCount, revisionCount }: HomePageProps) {
  const navigate = useNavigate()

  return (
    <div className="page page-home">
      <header className="page-header">
        <div>
          <h1 className="page-title">Mon Parc Auto</h1>
          <p className="page-subtitle">Gérez vos véhicules et entretiens</p>
        </div>
        <div className="avatar-circle" aria-hidden="true" />
      </header>

      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder="Rechercher un véhicule..."
        />
      </div>

      <div className="filter-row">
        <button className="chip chip-filled">Toutes</button>
        <button className="chip">Personnel</button>
        <button className="chip">Boulot</button>
        <button className="chip">Autre</button>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon stat-icon-blue" />
          <div>
            <p className="stat-label">Véhicules actifs</p>
            <p className="stat-value">{activeCount}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-orange" />
          <div>
            <p className="stat-label">Révision à prévoir</p>
            <p className="stat-value">{revisionCount}</p>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Mes Véhicules</h2>
          <button className="link-button" type="button">
            Voir tout
          </button>
        </div>

        <div className="vehicle-list">
          {vehicles.map((vehicle) => (
            <button
              key={vehicle.id}
              className="vehicle-card"
              type="button"
              onClick={() => navigate(`/vehicule/${vehicle.id}`)}
            >
              <div className="vehicle-card-image" />
              <div className="vehicle-card-body">
                <div className="vehicle-card-header">
                  <div>
                    <p className="vehicle-name">{vehicle.name}</p>
                    <p className="vehicle-subtitle">{vehicle.subtitle}</p>
                  </div>
                  <span className="badge badge-light">{vehicle.category}</span>
                </div>
                <div className="vehicle-card-footer">
                  <span
                    className={`status-dot status-dot-${vehicle.statusColor}`}
                  />
                  <span className="status-text">{vehicle.status}</span>
                  <span className="status-date">Rév: 12 Oct 2023</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <button
        className="fab-button"
        type="button"
        onClick={() => navigate('/ajouter')}
      >
        <Plus size={24} />
      </button>
    </div>
  )
}

type AddVehiclePageProps = {
  onAddVehicle: React.Dispatch<React.SetStateAction<Vehicle[]>>
}

function AddVehiclePage({ onAddVehicle }: AddVehiclePageProps) {
  const navigate = useNavigate()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = (formData.get('name') as string) || 'Nouveau véhicule'
    const plate = (formData.get('plate') as string) || 'XX-000-YY'
    const category = (formData.get('category') as VehicleCategory) || 'Personnel'
    const mileage = (formData.get('mileage') as string) || '0 km'

    const newVehicle: Vehicle = {
      id: Date.now().toString(),
      name,
      subtitle: 'Type non spécifié',
      plate,
      category,
      status: 'En ordre',
      statusColor: 'green',
      purchaseDate: (formData.get('purchaseDate') as string) || '',
      mileage,
      imageUrl: '',
      maintenance: [],
    }

    onAddVehicle((prev) => [...prev, newVehicle])
    navigate('/')
  }

  return (
    <div className="page">
      <header className="page-header page-header-with-back">
        <button
          type="button"
          className="icon-button"
          onClick={() => navigate(-1)}
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="page-title">Ajouter un véhicule</h1>
      </header>

      <form className="form" onSubmit={handleSubmit}>
        <div className="photo-placeholder">
          <span className="photo-icon" />
          <p className="photo-text">Ajouter une photo</p>
          <p className="photo-subtext">Appuyez pour choisir une photo</p>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="name">
            Nom / Modèle du véhicule
          </label>
          <input
            id="name"
            name="name"
            className="form-input"
            placeholder="Ex: Tesla Model 3"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="plate">
            Immatriculation
          </label>
          <input
            id="plate"
            name="plate"
            className="form-input"
            placeholder="AA-123-BB"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="category">
            Catégorie
          </label>
          <select id="category" name="category" className="form-input">
            <option value="Personnel">Personnel</option>
            <option value="Boulot">Boulot</option>
            <option value="Autre">Autre</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="purchaseDate">
            Date d&apos;achat
          </label>
          <input id="purchaseDate" name="purchaseDate" type="date" className="form-input" />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="mileage">
            Kilométrage actuel
          </label>
          <input
            id="mileage"
            name="mileage"
            className="form-input"
            placeholder="45 000 km"
          />
        </div>

        <button className="primary-button" type="submit">
          Ajouter le véhicule
        </button>
      </form>
    </div>
  )
}

type VehicleDetailsPageProps = {
  vehicles: Vehicle[]
  onVehiclesUpdate: React.Dispatch<React.SetStateAction<Vehicle[]>>
}

function VehicleDetailsPage({ vehicles, onVehiclesUpdate }: VehicleDetailsPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const id = location.pathname.split('/').pop()
  const vehicle = vehicles.find((v) => v.id === id)
  const [showAddMaintenance, setShowAddMaintenance] = useState(false)

  function handleAddMaintenance(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const title = (formData.get('title') as string) || 'Entretien'
    const description = (formData.get('description') as string) || ''
    const date = (formData.get('date') as string) || new Date().toLocaleDateString('fr-FR')
    const mileage = (formData.get('mileage') as string) || '0 km'

    const newMaintenance: MaintenanceItem = {
      id: Date.now().toString(),
      title,
      description,
      date,
      mileage,
      status: 'done',
    }

    onVehiclesUpdate((prev) =>
      prev.map((v) =>
        v.id === vehicle?.id
          ? { ...v, maintenance: [...v.maintenance, newMaintenance] }
          : v
      )
    )

    setShowAddMaintenance(false)
  }

  if (!vehicle) {
    return (
      <div className="page">
        <header className="page-header page-header-with-back">
          <button
            type="button"
            className="icon-button"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="page-title">Véhicule introuvable</h1>
        </header>
        <p>Le véhicule que vous cherchez n&apos;existe pas.</p>
      </div>
    )
  }

  return (
    <div className="page page-details">
      <header className="page-header page-header-with-back">
        <button
          type="button"
          className="icon-button"
          onClick={() => navigate(-1)}
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="page-title">Détails du Véhicule</h1>
      </header>

      <div className="details-image" />

      <div className="details-card">
        <div className="details-card-header">
          <div>
            <p className="vehicle-name">{vehicle.name}</p>
            <p className="vehicle-subtitle">{vehicle.subtitle}</p>
          </div>
          <span className="badge badge-light">{vehicle.category}</span>
        </div>
      </div>

      <div className="details-grid">
        <div className="info-card">
          <p className="info-label">Plaque d&apos;immatriculation</p>
          <p className="info-value">{vehicle.plate}</p>
        </div>
        <div className="info-card">
          <p className="info-label">Kilométrage actuel</p>
          <p className="info-value">{vehicle.mileage}</p>
        </div>
      </div>

      <section className="section">
        <h2 className="section-title">Historique d&apos;Entretien</h2>
        <div className="maintenance-list">
          {vehicle.maintenance.map((item) => (
            <div key={item.id} className="maintenance-item">
              <div className="maintenance-icon" />
              <div className="maintenance-content">
                <p className="maintenance-title">{item.title}</p>
                <p className="maintenance-description">{item.description}</p>
                <p className="maintenance-meta">
                  <span>{item.date}</span>
                  <span>•</span>
                  <span>{item.mileage}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {showAddMaintenance && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Ajouter un entretien</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowAddMaintenance(false)}
              >
                <ChevronLeft size={20} />
              </button>
            </div>
            <form className="form" onSubmit={handleAddMaintenance}>
              <div className="form-group">
                <label className="form-label" htmlFor="title">
                  Titre de l&apos;entretien
                </label>
                <input
                  id="title"
                  name="title"
                  className="form-input"
                  placeholder="Ex: Vidange complète"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="description">
                  Description
                </label>
                <input
                  id="description"
                  name="description"
                  className="form-input"
                  placeholder="Ex: Huile moteur + Filtre"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="date">
                  Date
                </label>
                <input id="date" name="date" type="date" className="form-input" />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="mileage">
                  Kilométrage
                </label>
                <input
                  id="mileage"
                  name="mileage"
                  className="form-input"
                  placeholder="45 000 km"
                />
              </div>

              <button className="primary-button" type="submit">
                Ajouter l&apos;entretien
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        className="fab-button fab-secondary"
        type="button"
        onClick={() => setShowAddMaintenance(true)}
      >
        <Plus size={24} />
      </button>
    </div>
  )
}

function BottomNav() {
  const location = useLocation()

  const items = [
    { label: 'Home', to: '/', icon: Home },
    { label: 'Véhicules', to: '/', icon: Car },
    { label: 'Service', to: '/', icon: Wrench },
    { label: 'Réglages', to: '/', icon: Settings },
  ]

  return (
    <nav className="bottom-nav">
      {items.map((item) => {
        const isActive = location.pathname === item.to
        const Icon = item.icon
        return (
          <Link
            key={item.label}
            to={item.to}
            className={`bottom-nav-item ${isActive ? 'bottom-nav-item-active' : ''}`}
          >
            <Icon size={20} className={isActive ? 'bottom-nav-icon-active' : ''} />
            <span className="bottom-nav-label">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export default App
