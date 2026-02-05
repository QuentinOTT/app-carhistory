import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch, Modal, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import {
  Settings as SettingsIcon,
  Globe,
  Bell,
  Database,
  Shield,
  ChevronRight,
  Download,
  Trash2,
  Save,
  User,
  Lock,
  AlertTriangle,
  LogIn,
  LogOut,
  Mail,
} from 'lucide-react-native';
import { useState, useEffect } from 'react';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomNav from './components/BottomNav';
import { signUp, signIn, signOut, getCurrentUser, signInAnonymously, AuthUser } from '../src/lib/authService';
import { useVehicles } from './context/VehicleContext';
import { onAuthStateChange } from '../src/lib/supabase';

type TabType = 'general' | 'notifications' | 'data' | 'fleet' | 'security';

export default function SettingsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { refreshVehicles } = useVehicles();
  const [activeTab, setActiveTab] = useState<TabType>('general');
  
  // États pour l'authentification
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // États pour les préférences
  const [unit, setUnit] = useState<'km' | 'mi'>('km');
  const [consumptionUnit, setConsumptionUnit] = useState<'L/100km' | 'km/L'>('L/100km');
  const [currency, setCurrency] = useState<'EUR' | 'USD' | 'GBP'>('EUR');
  const [language, setLanguage] = useState<'fr' | 'en'>('fr');
  const [timezone, setTimezone] = useState('Europe/Paris');

  // États pour les notifications
  const [alertThreshold, setAlertThreshold] = useState(500); // km
  const [alertDays, setAlertDays] = useState(30); // jours
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [weeklySummary, setWeeklySummary] = useState(true);

  // États pour les modals
  const [showDistanceUnitModal, setShowDistanceUnitModal] = useState(false);
  const [showConsumptionUnitModal, setShowConsumptionUnitModal] = useState(false);
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showTimezoneModal, setShowTimezoneModal] = useState(false);
  const [showAlertThresholdModal, setShowAlertThresholdModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCustomMaintenanceModal, setShowCustomMaintenanceModal] = useState(false);
  const [showTvaModal, setShowTvaModal] = useState(false);

  // États pour les types d'entretiens personnalisés
  const [customMaintenanceTypes, setCustomMaintenanceTypes] = useState<string[]>([]);
  const [newMaintenanceType, setNewMaintenanceType] = useState('');
  const [defaultTva, setDefaultTva] = useState(20); // %

  // Charger l'utilisateur actuel au démarrage et écouter les changements de session
  useEffect(() => {
    // Charger immédiatement
    loadCurrentUser();
    
    // Écouter les changements de session (connexion/déconnexion)
    const unsubscribe = onAuthStateChange((user) => {
      if (user) {
        setCurrentUser({
          id: user.id,
          email: user.email,
          isAnonymous: user.is_anonymous || false,
        });
      } else {
        setCurrentUser(null);
      }
    });
    
    return () => {
      unsubscribe();
    };
  }, []);

  // Recharger aussi quand on revient sur la page
  useEffect(() => {
    if (pathname === '/settings') {
      loadCurrentUser();
    }
  }, [pathname]);

  const loadCurrentUser = async () => {
    const user = await getCurrentUser();
    setCurrentUser(user);
  };

  const handleSignUp = async () => {
    if (!authEmail || !authPassword) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (authPassword.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    try {
      setAuthLoading(true);
      await signUp(authEmail, authPassword);
      Alert.alert('Succès', 'Compte créé avec succès ! Vérifiez votre email pour confirmer votre compte.');
      await loadCurrentUser();
      await refreshVehicles();
      setShowAuthModal(false);
      setAuthEmail('');
      setAuthPassword('');
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors de la création du compte');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignIn = async () => {
    if (!authEmail || !authPassword) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    try {
      setAuthLoading(true);
      await signIn(authEmail, authPassword);
      await loadCurrentUser();
      await refreshVehicles();
      setShowAuthModal(false);
      setAuthEmail('');
      setAuthPassword('');
      Alert.alert('Succès', 'Connexion réussie !');
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors de la connexion');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      // Après déconnexion, créer une session anonyme pour continuer à utiliser l'app
      await signInAnonymously();
      await loadCurrentUser();
      await refreshVehicles();
      Alert.alert('Succès', 'Déconnexion réussie');
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors de la déconnexion');
    }
  };

  const handleExportData = () => {
    // TODO: Implémenter l'export CSV/Excel
    alert('Fonctionnalité d\'export à venir');
  };

  const handleBackup = () => {
    // TODO: Implémenter la sauvegarde
    alert('Fonctionnalité de sauvegarde à venir');
  };

  const handleRestore = () => {
    // TODO: Implémenter la restauration
    alert('Fonctionnalité de restauration à venir');
  };

  const handleDeleteAccount = () => {
    // TODO: Implémenter la suppression
    alert('Fonctionnalité de suppression à venir');
    setShowDeleteModal(false);
  };

  const handleAddCustomMaintenance = () => {
    if (newMaintenanceType.trim()) {
      setCustomMaintenanceTypes([...customMaintenanceTypes, newMaintenanceType.trim()]);
      setNewMaintenanceType('');
      setShowCustomMaintenanceModal(false);
    }
  };

  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: 'general', label: 'Général', icon: Globe },
    { id: 'notifications', label: 'Alertes', icon: Bell },
    { id: 'data', label: 'Données', icon: Database },
    { id: 'fleet', label: 'Flotte', icon: SettingsIcon },
    { id: 'security', label: 'Sécurité', icon: Shield },
  ];

  const renderGeneralTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.settingCard}>
        <View style={styles.settingCardHeader}>
          <View style={[styles.iconContainer, styles.iconContainerBlue]}>
            <Globe size={20} color="#1d4ed8" />
          </View>
          <Text style={styles.settingCardTitle}>Unités et Système</Text>
        </View>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => setShowDistanceUnitModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Unités de distance</Text>
            <Text style={styles.settingRowValue}>{unit === 'km' ? 'Kilomètres (km)' : 'Miles (mi)'}</Text>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => setShowConsumptionUnitModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Unités de consommation</Text>
            <Text style={styles.settingRowValue}>{consumptionUnit}</Text>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => setShowCurrencyModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Devise</Text>
            <Text style={styles.settingRowValue}>
              {currency === 'EUR' ? 'Euros (€)' : currency === 'USD' ? 'Dollars ($)' : 'Livres (£)'}
            </Text>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => setShowLanguageModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Langue</Text>
            <Text style={styles.settingRowValue}>{language === 'fr' ? 'Français' : 'English'}</Text>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.settingRow, styles.settingRowLast]}
          onPress={() => setShowTimezoneModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Fuseau horaire</Text>
            <Text style={styles.settingRowValue}>{timezone}</Text>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderNotificationsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.settingCard}>
        <View style={styles.settingCardHeader}>
          <View style={[styles.iconContainer, styles.iconContainerOrange]}>
            <Bell size={20} color="#ea580c" />
          </View>
          <Text style={styles.settingCardTitle}>Seuils d'alerte</Text>
        </View>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => setShowAlertThresholdModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Seuil kilométrage</Text>
            <Text style={styles.settingRowValue}>{alertThreshold} km avant l'échéance</Text>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.settingRow, styles.settingRowLast]}
          onPress={() => setShowAlertThresholdModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Seuil temporel</Text>
            <Text style={styles.settingRowValue}>{alertDays} jours avant l'échéance</Text>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>
      </View>

      <View style={styles.settingCard}>
        <View style={styles.settingCardHeader}>
          <View style={[styles.iconContainer, styles.iconContainerPurple]}>
            <Bell size={20} color="#8b5cf6" />
          </View>
          <Text style={styles.settingCardTitle}>Canaux de réception</Text>
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Notifications push</Text>
            <Text style={styles.settingRowSubtext}>Recevoir sur votre appareil</Text>
          </View>
          <Switch
            value={pushNotifications}
            onValueChange={setPushNotifications}
            trackColor={{ false: '#d1d5db', true: '#1d4ed8' }}
            thumbColor="#ffffff"
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Notifications email</Text>
            <Text style={styles.settingRowSubtext}>Recevoir par email</Text>
          </View>
          <Switch
            value={emailNotifications}
            onValueChange={setEmailNotifications}
            trackColor={{ false: '#d1d5db', true: '#1d4ed8' }}
            thumbColor="#ffffff"
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Notifications SMS</Text>
            <Text style={styles.settingRowSubtext}>Recevoir par SMS</Text>
          </View>
          <Switch
            value={smsNotifications}
            onValueChange={setSmsNotifications}
            trackColor={{ false: '#d1d5db', true: '#1d4ed8' }}
            thumbColor="#ffffff"
          />
        </View>

        <View style={[styles.settingRow, styles.settingRowLast]}>
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Résumé hebdomadaire</Text>
            <Text style={styles.settingRowSubtext}>Rapport chaque lundi matin</Text>
          </View>
          <Switch
            value={weeklySummary}
            onValueChange={setWeeklySummary}
            trackColor={{ false: '#d1d5db', true: '#1d4ed8' }}
            thumbColor="#ffffff"
          />
        </View>
      </View>
    </View>
  );

  const renderDataTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.settingCard}>
        <View style={styles.settingCardHeader}>
          <View style={[styles.iconContainer, styles.iconContainerGreen]}>
            <Database size={20} color="#22c55e" />
          </View>
          <Text style={styles.settingCardTitle}>Gestion des Données</Text>
        </View>

        <TouchableOpacity style={styles.settingRow} onPress={handleExportData} activeOpacity={0.7}>
          <View style={styles.settingRowContent}>
            <View style={styles.settingRowWithIcon}>
              <Download size={18} color="#1d4ed8" />
              <View>
                <Text style={styles.settingRowLabel}>Exporter les données</Text>
                <Text style={styles.settingRowSubtext}>CSV/Excel - Historique complet</Text>
              </View>
            </View>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} onPress={handleBackup} activeOpacity={0.7}>
          <View style={styles.settingRowContent}>
            <View style={styles.settingRowWithIcon}>
              <Save size={18} color="#1d4ed8" />
              <View>
                <Text style={styles.settingRowLabel}>Sauvegarder</Text>
                <Text style={styles.settingRowSubtext}>Créer une copie de secours</Text>
              </View>
            </View>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} onPress={handleRestore} activeOpacity={0.7}>
          <View style={styles.settingRowContent}>
            <View style={styles.settingRowWithIcon}>
              <Database size={18} color="#1d4ed8" />
              <View>
                <Text style={styles.settingRowLabel}>Restaurer</Text>
                <Text style={styles.settingRowSubtext}>Restaurer depuis une sauvegarde</Text>
              </View>
            </View>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.settingRow, styles.settingRowDanger, styles.settingRowLast]}
          onPress={() => setShowDeleteModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingRowContent}>
            <View style={styles.settingRowWithIcon}>
              <Trash2 size={18} color="#ef4444" />
              <View>
                <Text style={[styles.settingRowLabel, styles.settingRowLabelDanger]}>
                  Supprimer le compte
                </Text>
                <Text style={styles.settingRowSubtext}>Supprimer toutes les données (RGPD)</Text>
              </View>
            </View>
          </View>
          <ChevronRight size={18} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFleetTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.settingCard}>
        <View style={styles.settingCardHeader}>
          <View style={[styles.iconContainer, styles.iconContainerBlue]}>
            <SettingsIcon size={20} color="#1d4ed8" />
          </View>
          <Text style={styles.settingCardTitle}>Paramètres de Flotte</Text>
        </View>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => setShowCustomMaintenanceModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>Types d'entretiens personnalisés</Text>
            <Text style={styles.settingRowValue}>
              {customMaintenanceTypes.length > 0
                ? `${customMaintenanceTypes.length} type${customMaintenanceTypes.length > 1 ? 's' : ''}`
                : 'Aucun'}
            </Text>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.settingRow, styles.settingRowLast]}
          onPress={() => setShowTvaModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingRowContent}>
            <Text style={styles.settingRowLabel}>TVA par défaut</Text>
            <Text style={styles.settingRowValue}>{defaultTva}%</Text>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSecurityTab = () => (
    <View style={styles.tabContent}>
      {/* Section Authentification */}
      <View style={styles.settingCard}>
        <View style={styles.settingCardHeader}>
          <View style={[styles.iconContainer, styles.iconContainerBlue]}>
            <LogIn size={20} color="#1d4ed8" />
          </View>
          <Text style={styles.settingCardTitle}>Authentification</Text>
        </View>

        {currentUser ? (
          <>
            <View style={styles.settingRow}>
              <View style={styles.settingRowContent}>
                <View style={styles.settingRowWithIcon}>
                  <User size={18} color="#1d4ed8" />
                  <View>
                    <Text style={styles.settingRowLabel}>
                      {currentUser.isAnonymous ? 'Mode anonyme' : currentUser.email || 'Utilisateur connecté'}
                    </Text>
                    <Text style={styles.settingRowSubtext}>
                      {currentUser.isAnonymous 
                        ? 'Connecté en mode anonyme - Créez un compte pour sauvegarder vos données'
                        : 'Compte connecté - Vos données sont sauvegardées'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
            {currentUser.isAnonymous && (
              <TouchableOpacity 
                style={styles.settingRow} 
                onPress={() => {
                  setAuthMode('signup');
                  setShowAuthModal(true);
                }}
                activeOpacity={0.7}
              >
                <View style={styles.settingRowContent}>
                  <View style={styles.settingRowWithIcon}>
                    <Mail size={18} color="#1d4ed8" />
                    <View>
                      <Text style={styles.settingRowLabel}>Créer un compte</Text>
                      <Text style={styles.settingRowSubtext}>Sauvegarder vos données avec un compte</Text>
                    </View>
                  </View>
                </View>
                <ChevronRight size={18} color="#9ca3af" />
              </TouchableOpacity>
            )}
            {!currentUser.isAnonymous && (
              <TouchableOpacity 
                style={styles.settingRow} 
                onPress={handleSignOut}
                activeOpacity={0.7}
              >
                <View style={styles.settingRowContent}>
                  <View style={styles.settingRowWithIcon}>
                    <LogOut size={18} color="#ef4444" />
                    <View>
                      <Text style={[styles.settingRowLabel, { color: '#ef4444' }]}>Se déconnecter</Text>
                      <Text style={styles.settingRowSubtext}>Déconnecter votre compte</Text>
                    </View>
                  </View>
                </View>
                <ChevronRight size={18} color="#ef4444" />
              </TouchableOpacity>
            )}
          </>
        ) : (
          <>
            <TouchableOpacity 
              style={styles.settingRow} 
              onPress={() => {
                setAuthMode('login');
                setShowAuthModal(true);
              }}
              activeOpacity={0.7}
            >
              <View style={styles.settingRowContent}>
                <View style={styles.settingRowWithIcon}>
                  <LogIn size={18} color="#1d4ed8" />
                  <View>
                    <Text style={styles.settingRowLabel}>Se connecter</Text>
                    <Text style={styles.settingRowSubtext}>Connectez-vous pour sauvegarder vos données</Text>
                  </View>
                </View>
              </View>
              <ChevronRight size={18} color="#9ca3af" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.settingRow, styles.settingRowLast]} 
              onPress={() => {
                setAuthMode('signup');
                setShowAuthModal(true);
              }}
              activeOpacity={0.7}
            >
              <View style={styles.settingRowContent}>
                <View style={styles.settingRowWithIcon}>
                  <User size={18} color="#1d4ed8" />
                  <View>
                    <Text style={styles.settingRowLabel}>Créer un compte</Text>
                    <Text style={styles.settingRowSubtext}>Inscrivez-vous pour commencer</Text>
                  </View>
                </View>
              </View>
              <ChevronRight size={18} color="#9ca3af" />
            </TouchableOpacity>
          </>
        )}
      </View>

      <View style={styles.settingCard}>
        <View style={styles.settingCardHeader}>
          <View style={[styles.iconContainer, styles.iconContainerRed]}>
            <Shield size={20} color="#ef4444" />
          </View>
          <Text style={styles.settingCardTitle}>Sécurité et Profil</Text>
        </View>

        {currentUser && !currentUser.isAnonymous && (
          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <View style={styles.settingRowContent}>
              <View style={styles.settingRowWithIcon}>
                <User size={18} color="#1d4ed8" />
                <View>
                  <Text style={styles.settingRowLabel}>Profil utilisateur</Text>
                  <Text style={styles.settingRowSubtext}>Modifier vos informations</Text>
                </View>
              </View>
            </View>
            <ChevronRight size={18} color="#9ca3af" />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
          <View style={styles.settingRowContent}>
            <View style={styles.settingRowWithIcon}>
              <Lock size={18} color="#1d4ed8" />
              <View>
                <Text style={styles.settingRowLabel}>Modifier le mot de passe</Text>
                <Text style={styles.settingRowSubtext}>Changer votre mot de passe</Text>
              </View>
            </View>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        <View style={styles.settingRow}>
          <View style={styles.settingRowContent}>
            <View style={styles.settingRowWithIcon}>
              <Shield size={18} color="#1d4ed8" />
              <View>
                <Text style={styles.settingRowLabel}>Double authentification (2FA)</Text>
                <Text style={styles.settingRowSubtext}>Sécuriser votre compte</Text>
              </View>
            </View>
          </View>
          <Switch
            value={false}
            onValueChange={() => {}}
            trackColor={{ false: '#d1d5db', true: '#1d4ed8' }}
            thumbColor="#ffffff"
          />
        </View>

        <TouchableOpacity style={[styles.settingRow, styles.settingRowLast]} activeOpacity={0.7}>
          <View style={styles.settingRowContent}>
            <View style={styles.settingRowWithIcon}>
              <User size={18} color="#1d4ed8" />
              <View>
                <Text style={styles.settingRowLabel}>Gestion des rôles</Text>
                <Text style={styles.settingRowSubtext}>Administrateur, Conducteur, etc.</Text>
              </View>
            </View>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return renderGeneralTab();
      case 'notifications':
        return renderNotificationsTab();
      case 'data':
        return renderDataTab();
      case 'fleet':
        return renderFleetTab();
      case 'security':
        return renderSecurityTab();
      default:
        return renderGeneralTab();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
          <View>
            <Text style={styles.title}>Réglages</Text>
            <Text style={styles.subtitle}>Personnalisez votre application</Text>
          </View>
        </View>

        {/* Onglets */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tabsContainer}
          contentContainerStyle={styles.tabsContent}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tab, isActive && styles.tabActive]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.7}
              >
                <Icon size={16} color={isActive ? '#ffffff' : '#6b7280'} />
                <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Contenu de l'onglet */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {renderTabContent()}
          <View style={styles.bottomSpacer} />
        </ScrollView>

        <BottomNav pathname={pathname} router={router} />

        {/* Modals - identiques à avant */}
        <Modal visible={showDistanceUnitModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Unités de distance</Text>
                <TouchableOpacity onPress={() => setShowDistanceUnitModal(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.modalOptions}>
                <TouchableOpacity
                  style={[styles.modalOption, unit === 'km' && styles.modalOptionSelected]}
                  onPress={() => {
                    setUnit('km');
                    setShowDistanceUnitModal(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, unit === 'km' && styles.modalOptionTextSelected]}>
                    Kilomètres (km)
                  </Text>
                  {unit === 'km' && <Text style={styles.modalOptionCheckmark}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalOption, unit === 'mi' && styles.modalOptionSelected]}
                  onPress={() => {
                    setUnit('mi');
                    setShowDistanceUnitModal(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, unit === 'mi' && styles.modalOptionTextSelected]}>
                    Miles (mi)
                  </Text>
                  {unit === 'mi' && <Text style={styles.modalOptionCheckmark}>✓</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={showConsumptionUnitModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Unités de consommation</Text>
                <TouchableOpacity onPress={() => setShowConsumptionUnitModal(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.modalOptions}>
                <TouchableOpacity
                  style={[
                    styles.modalOption,
                    consumptionUnit === 'L/100km' && styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    setConsumptionUnit('L/100km');
                    setShowConsumptionUnitModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      consumptionUnit === 'L/100km' && styles.modalOptionTextSelected,
                    ]}
                  >
                    Litres pour 100 km (L/100km)
                  </Text>
                  {consumptionUnit === 'L/100km' && <Text style={styles.modalOptionCheckmark}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalOption, consumptionUnit === 'km/L' && styles.modalOptionSelected]}
                  onPress={() => {
                    setConsumptionUnit('km/L');
                    setShowConsumptionUnitModal(false);
                  }}
                >
                  <Text
                    style={[styles.modalOptionText, consumptionUnit === 'km/L' && styles.modalOptionTextSelected]}
                  >
                    Kilomètres par litre (km/L)
                  </Text>
                  {consumptionUnit === 'km/L' && <Text style={styles.modalOptionCheckmark}>✓</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={showCurrencyModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Devise</Text>
                <TouchableOpacity onPress={() => setShowCurrencyModal(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.modalOptions}>
                {(['EUR', 'USD', 'GBP'] as const).map((curr) => (
                  <TouchableOpacity
                    key={curr}
                    style={[styles.modalOption, currency === curr && styles.modalOptionSelected]}
                    onPress={() => {
                      setCurrency(curr);
                      setShowCurrencyModal(false);
                    }}
                  >
                    <Text style={[styles.modalOptionText, currency === curr && styles.modalOptionTextSelected]}>
                      {curr === 'EUR' ? 'Euros (€)' : curr === 'USD' ? 'Dollars ($)' : 'Livres (£)'}
                    </Text>
                    {currency === curr && <Text style={styles.modalOptionCheckmark}>✓</Text>}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={showLanguageModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Langue</Text>
                <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.modalOptions}>
                <TouchableOpacity
                  style={[styles.modalOption, language === 'fr' && styles.modalOptionSelected]}
                  onPress={() => {
                    setLanguage('fr');
                    setShowLanguageModal(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, language === 'fr' && styles.modalOptionTextSelected]}>
                    Français
                  </Text>
                  {language === 'fr' && <Text style={styles.modalOptionCheckmark}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalOption, language === 'en' && styles.modalOptionSelected]}
                  onPress={() => {
                    setLanguage('en');
                    setShowLanguageModal(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, language === 'en' && styles.modalOptionTextSelected]}>
                    English
                  </Text>
                  {language === 'en' && <Text style={styles.modalOptionCheckmark}>✓</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={showTimezoneModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Fuseau horaire</Text>
                <TouchableOpacity onPress={() => setShowTimezoneModal(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.modalOptions}>
                {['Europe/Paris', 'Europe/London', 'America/New_York', 'Asia/Tokyo'].map((tz) => (
                  <TouchableOpacity
                    key={tz}
                    style={[styles.modalOption, timezone === tz && styles.modalOptionSelected]}
                    onPress={() => {
                      setTimezone(tz);
                      setShowTimezoneModal(false);
                    }}
                  >
                    <Text style={[styles.modalOptionText, timezone === tz && styles.modalOptionTextSelected]}>
                      {tz}
                    </Text>
                    {timezone === tz && <Text style={styles.modalOptionCheckmark}>✓</Text>}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={showAlertThresholdModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Seuil d'alerte</Text>
                <TouchableOpacity onPress={() => setShowAlertThresholdModal(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.form}>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Kilométrage avant l'échéance (km)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={alertThreshold.toString()}
                    onChangeText={(text) => {
                      const num = parseInt(text) || 0;
                      if (num >= 0) setAlertThreshold(num);
                    }}
                    keyboardType="numeric"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Jours avant l'échéance</Text>
                  <TextInput
                    style={styles.formInput}
                    value={alertDays.toString()}
                    onChangeText={(text) => {
                      const num = parseInt(text) || 0;
                      if (num >= 0) setAlertDays(num);
                    }}
                    keyboardType="numeric"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => setShowAlertThresholdModal(false)}
                >
                  <Text style={styles.primaryButtonText}>Enregistrer</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={showCustomMaintenanceModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Types d'entretiens personnalisés</Text>
                <TouchableOpacity onPress={() => setShowCustomMaintenanceModal(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalScroll}>
                {customMaintenanceTypes.length > 0 ? (
                  customMaintenanceTypes.map((type, index) => (
                    <View key={index} style={styles.customTypeItem}>
                      <Text style={styles.customTypeText}>{type}</Text>
                      <TouchableOpacity
                        onPress={() =>
                          setCustomMaintenanceTypes(customMaintenanceTypes.filter((_, i) => i !== index))
                        }
                      >
                        <Trash2 size={18} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyText}>Aucun type personnalisé</Text>
                )}
                <View style={styles.form}>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Ajouter un nouveau type</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="Ex: Nettoyage intérieur complet"
                      value={newMaintenanceType}
                      onChangeText={setNewMaintenanceType}
                      placeholderTextColor="#9ca3af"
                    />
                  </View>
                  <TouchableOpacity style={styles.primaryButton} onPress={handleAddCustomMaintenance}>
                    <Text style={styles.primaryButtonText}>Ajouter</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        <Modal visible={showTvaModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>TVA par défaut</Text>
                <TouchableOpacity onPress={() => setShowTvaModal(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.form}>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Taux de TVA (%)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={defaultTva.toString()}
                    onChangeText={(text) => {
                      const num = parseFloat(text) || 0;
                      if (num >= 0 && num <= 100) setDefaultTva(num);
                    }}
                    keyboardType="numeric"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
                <TouchableOpacity style={styles.primaryButton} onPress={() => setShowTvaModal(false)}>
                  <Text style={styles.primaryButtonText}>Enregistrer</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={showDeleteModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.deleteModalContent}>
              <AlertTriangle size={48} color="#ef4444" />
              <Text style={styles.deleteModalTitle}>Supprimer le compte</Text>
              <Text style={styles.deleteModalText}>
                Cette action est irréversible. Toutes vos données seront définitivement supprimées.
              </Text>
              <View style={styles.deleteModalActions}>
                <TouchableOpacity
                  style={styles.deleteModalCancel}
                  onPress={() => setShowDeleteModal(false)}
                >
                  <Text style={styles.deleteModalCancelText}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteModalConfirm} onPress={handleDeleteAccount}>
                  <Text style={styles.deleteModalConfirmText}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Modal d'authentification */}
        <Modal visible={showAuthModal} transparent animationType="slide">
          <KeyboardAvoidingView
            style={styles.modalOverlay}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {authMode === 'login' ? 'Se connecter' : 'Créer un compte'}
                </Text>
                <TouchableOpacity onPress={() => setShowAuthModal(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <ScrollView 
                style={styles.form}
                contentContainerStyle={styles.formContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Email</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="votre@email.com"
                    value={authEmail}
                    onChangeText={setAuthEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Mot de passe</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="••••••••"
                    value={authPassword}
                    onChangeText={setAuthPassword}
                    secureTextEntry
                    placeholderTextColor="#9ca3af"
                  />
                </View>
                {authMode === 'login' && (
                  <TouchableOpacity
                    style={styles.linkButton}
                    onPress={() => {
                      Alert.alert('Info', 'Fonctionnalité de réinitialisation à venir');
                    }}
                  >
                    <Text style={styles.linkButtonText}>Mot de passe oublié ?</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[styles.primaryButton, authLoading && styles.primaryButtonDisabled]}
                  onPress={authMode === 'login' ? handleSignIn : handleSignUp}
                  disabled={authLoading}
                >
                  <Text style={styles.primaryButtonText}>
                    {authLoading 
                      ? (authMode === 'login' ? 'Connexion...' : 'Création...')
                      : (authMode === 'login' ? 'Se connecter' : 'Créer le compte')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.switchAuthButton}
                  onPress={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                >
                  <Text style={styles.switchAuthText}>
                    {authMode === 'login' 
                      ? 'Pas encore de compte ? Créer un compte'
                      : 'Déjà un compte ? Se connecter'}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#020617',
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  tabsContainer: {
    maxHeight: 60,
    marginBottom: 12,
  },
  tabsContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginRight: 8,
  },
  tabActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6b7280',
  },
  tabLabelActive: {
    color: '#ffffff',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  settingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 25,
    elevation: 6,
  },
  settingCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerBlue: {
    backgroundColor: '#dbeafe',
  },
  iconContainerOrange: {
    backgroundColor: '#ffedd5',
  },
  iconContainerPurple: {
    backgroundColor: '#f3e8ff',
  },
  iconContainerGreen: {
    backgroundColor: '#dcfce7',
  },
  iconContainerRed: {
    backgroundColor: '#fee2e2',
  },
  settingCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  settingRowLast: {
    borderBottomWidth: 0,
  },
  settingRowDanger: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  settingRowContent: {
    flex: 1,
  },
  settingRowWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingRowLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  settingRowLabelDanger: {
    color: '#ef4444',
  },
  settingRowValue: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  settingRowSubtext: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  bottomSpacer: {
    height: 100,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingBottom: 32,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#020617',
  },
  closeButtonText: {
    fontSize: 24,
    color: '#6b7280',
  },
  modalOptions: {
    paddingHorizontal: 20,
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    marginBottom: 8,
  },
  modalOptionSelected: {
    backgroundColor: '#dbeafe',
  },
  modalOptionText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '500',
  },
  modalOptionTextSelected: {
    color: '#1d4ed8',
    fontWeight: '600',
  },
  modalOptionCheckmark: {
    fontSize: 18,
    color: '#1d4ed8',
    fontWeight: 'bold',
  },
  modalScroll: {
    maxHeight: 400,
  },
  form: {
    paddingHorizontal: 20,
  },
  formContent: {
    paddingBottom: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
    fontWeight: '500',
  },
  formInput: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 12,
    fontSize: 14,
    backgroundColor: '#ffffff',
    color: '#020617',
  },
  primaryButton: {
    marginTop: 8,
    borderRadius: 999,
    backgroundColor: '#111827',
    padding: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f9fafb',
  },
  customTypeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    marginBottom: 8,
    marginHorizontal: 20,
  },
  customTypeText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    padding: 32,
  },
  deleteModalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    margin: 20,
    alignItems: 'center',
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  deleteModalText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  deleteModalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  deleteModalCancel: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  deleteModalCancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  deleteModalConfirm: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#ef4444',
    alignItems: 'center',
  },
  deleteModalConfirmText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
  },
  linkButton: {
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  linkButtonText: {
    fontSize: 13,
    color: '#1d4ed8',
    fontWeight: '500',
  },
  switchAuthButton: {
    marginTop: 16,
    padding: 12,
    alignItems: 'center',
  },
  switchAuthText: {
    fontSize: 14,
    color: '#6b7280',
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
});
