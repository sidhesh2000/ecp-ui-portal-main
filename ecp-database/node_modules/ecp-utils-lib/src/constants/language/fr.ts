const LabelKeyConfig = {
    
    // Étiquettes communes utilisées dans TOUS les modules (universelles)
    "common": {
        "actions": "Actions",
        "status": "État",
        "age": "Âge",
        "running": "En cours",
        "blocked": "Bloqué",
        "failed": "Échoué",
        "action1": "Action 1",
        "action2": "Action 2", 
        "action3": "Action 3",
        "action4": "Action 4",
        "save": "Enregistrer",
        "cancel": "Annuler",
        "delete": "Supprimer",
        "edit": "Modifier",
        "create": "Créer",
        "update": "Mettre à jour",
        "refresh": "Actualiser",
        "back": "Retour"
    },
    
    // Espace de noms des composants du système de conception
    "designSystem": {
        // Composant d'en-tête ECP
        "header": {
            // Éléments du menu principal
            "dashboard": "Tableau de bord",
            "compute": "Calcul",
            "storage": "Stockage", 
            "containerInfra": "Infra Conteneurs",
            "network": "Réseau",
            "orchestration": "Orchestration",
            "share": "Partager",
            "backups": "Sauvegardes",
            "identityAccess": "Identité et Accès",
            
            // Sous-menu Calcul
            "instance": "Instance",
            "instanceDescription": "Lancer et gérer une machine virtuelle.",
            "image": "Image",
            "imageDescription": "Créer et gérer une machine virtuelle.",
            "keyPair": "Paire de Clés",
            "keyPairDescription": "Gérer les paires de clés SSH.",
            "serverGroups": "Groupes de Serveurs",
            "serverGroupsDescription": "Organiser et gérer les groupes de serveurs.",
            
            // Sous-menu Stockage
            "containers": "Conteneurs",
            "containersDescription": "Gérer et allouer le stockage.",
            
            // Sous-menu Infra Conteneurs
            "clusters": "Clusters",
            "clustersTemplates": "Modèles de Clusters",
            
            // Sous-menu Réseau
            "networks": "Réseaux",
            "securityGroups": "Groupes de Sécurité",
            "routers": "Routeurs",
            "loadBalancers": "Équilibreurs de Charge",
            "floatingIps": "IPs Flottantes",
            "trunks": "Troncs",
            
            // Sous-menu Orchestration
            "stacks": "Piles",
            "resourceTypes": "Types de Ressources",
            "templateVersions": "Versions de Modèles",
            "templatesGenerator": "Générateur de Modèles",
            
            // Sous-menu Partager
            "shares": "Partages",
            "shareSnapshots": "Instantanés de Partages",
            "shareServices": "Services de Partages",
            "shareGroups": "Groupes de Partages",
            "shareGroupsSnapshots": "Instantanés de Groupes de Partages",
            
            // Sous-menu Sauvegardes
            "workLoads": "Charges de Travail",
            "setting": "Paramètres",
            
            // Sous-menu Identité et Accès
            "projects": "Projets",
            "applicationCredentials": "Identifiants d'Application",
            
            // Éléments d'interface
            "selectProject": "Sélectionner un Projet",
            "search": "Rechercher",
            "accountSettings": "Paramètres du compte",
            "region": "RÉGION",
            "regionValue": "USA-Nord",
            "domain": "DOMAINE",
            "domainValue": "Portail-DEV",
            "userSettings": "Paramètres Utilisateur",
            "help": "Aide",
            "alphaRcFile": "Fichier Alpha RC",
            "logout": "Déconnexion"
        }
    },
    
    // Espace de noms du module Calcul
    "compute": {
        // Étiquettes de navigation et fil d'Ariane
        "breadcrumb": {
            "compute": "Calcul",
            "instance": "Instance",
            "serverGroups": "Groupes de Serveurs"
        },
        
        // Titres de pages
        "pageTitle": {
            "instanceListTitle": "Instance",
            "serverGroupsTitle": "Groupes de Serveurs",
            "instanceDetailsTitle": "Détails de l'Instance",
            "createInstanceTitle": "Créer une Instance",
            "consoleTitle": "Console",
            "logTitle": "Journal",
            "actionLogTitle": "Journal d'Action",
            "overviewTitle": "Aperçu",
            "interfaceTitle": "Interface"
        },
        
        // Page Groupes de Serveurs
        "serverGroups": {
            // Colonnes du tableau
            "name": "Nom",
            "id": "ID", 
            "policy": "Politique",
            
            // Étiquettes de formulaire
            "createServerGroup": "Créer un Groupe de Serveurs",
            "serverGroupName": "Nom du Groupe de Serveurs",
            
            // Options de politique
            "affinity": "Affinité",
            "antiAffinity": "Anti-Affinité"
        },
        
        // Page Création d'Instance
        "instanceCreate": {
            "createCompute": "Créer un calcul",
            "firstName": "Prénom",
            "lastName": "Nom de famille",
            "submit": "Soumettre"
        },
        
        // Page Détails de l'Instance
        "instanceDetails": {
            "name": "Nom",
            "incrementBy5": "Incrémenter de 5"
        },
        
        // Page Console
        "console": {
            "console": "Console",
            "fullConsole": "Console Complète",
            "openFullConsole": "Ouvrir la Console Complète"
        },
        
        // Page Journal
        "log": {
            "log": "Journal",
            "fullLog": "Journal Complet", 
            "openFullLog": "Ouvrir le Journal Complet",
            "instanceConsoleLog": "Journal de Console d'Instance",
            "lines": "Lignes",
            "goToFullLog": "ALLER AU JOURNAL COMPLET",
            "back": "Retour"
        },
        
        // Page Journal d'Action
        "actionLog": {
            "actionLog": "Journal d'Action",
            "requestedId": "ID Demandé",
            "action": "Action", 
            "startTime": "Heure de Début",
            "user": "Utilisateur",
            "message": "Message"
        },
        
        // Page Aperçu
        "overview": {
            "overview": "APERÇU",
            "interfaces": "INTERFACES", 
            "log": "JOURNAL",
            "console": "CONSOLE",
            "actionLog": "JOURNAL D'ACTION",
            "moreActions": "PLUS D'ACTIONS",
            
            // Sous-onglets
            "details": "DÉTAILS",
            "specs": "SPÉCIFICATIONS", 
            "ipAddress": "ADRESSE IP",
            "securityGroups": "GROUPES DE SÉCURITÉ",
            "metadata": "MÉTADONNÉES",
            "volumeAttached": "VOLUME ATTACHÉ",
            
            // Étiquettes de tableau - Onglet Détails
            "name": "Nom",
            "id": "ID",
            "description": "Description", 
            "projectId": "ID du Projet",
            "availabilityZone": "Zone de Disponibilité",
            "createdAt": "Créé le",
            "locked": "Verrouillé",
            
            // Étiquettes de tableau - Onglet Spécifications
            "flavorName": "Nom de la Saveur",
            "ram": "RAM",
            "disk": "Disque", 
            "vcpus": "vCPUs",
            
            // Éléments de menu
            "selectEdit": "Sélectionner Modifier",
            "selectDelete": "Sélectionner Supprimer", 
            "selectShare": "Sélectionner Partager",
            
            // Messages
            "noSpecsData": "Aucune donnée de spécification disponible.",
            "noIpsFound": "Aucune IP trouvée.",
            "noSecurityGroups": "Aucun groupe de sécurité trouvé.",
            "noMetadata": "Aucune métadonnée disponible.",
            "noVolumesAttached": "Aucun volume attaché.",
            "volume": "Volume"
        },
        
        // Page Interface
        "interface": {
            "interface": "Interface",
            "networkInterface": "Interface Réseau",
            "name": "Nom",
            "network": "Réseau",
            "fixedIps": "IPs Fixes", 
            "ipAddress": "Adresse IP",
            "macAddress": "Adresse MAC",
            "state": "État", 
            "networkType": "Type de Réseau",
            "adminState": "État Admin"
        },
        
        // Étiquettes spécifiques à la page Liste d'Instances
        "instanceList": {
            // En-têtes de colonnes du tableau
            "instanceName": "Nom de l'Instance",
            "imageName": "Nom de l'Image",
            "ipAddress": "Adresse IP",
            "flavor": "Saveur",
            "keyPair": "Paire de Clés",
            "availableZone": "Zone Disponible",
            "task": "Tâche",
            "powerState": "État d'Alimentation",
            
            // Étiquettes du tableau de bord
            "instancesDashboard": "Tableau de Bord des Instances",
            "totalInstances": "Instances Totales",
            
            // Boutons
            "launchInstance": "LANCER UNE INSTANCE"
        }
    },
    
    // Espace de noms du module Portail
    "portal": {
        // Navigation et fil d'Ariane
        "breadcrumb": {
            "portal": "Portail",
            "dashboard": "Tableau de Bord"
        },
        
        // Titres de pages
        "pageTitle": {
            "dashboard": "Tableau de Bord",
            "login": "Connexion",
            "welcome": "Bienvenue sur le Portail ECP"
        },
        
        // Page de Connexion
        "login": {
            "title": "Connexion",
            "domain": "Domaine",
            "username": "Nom d'Utilisateur", 
            "password": "Mot de Passe",
            "loginButton": "Se Connecter",
            "loginError": "Identifiants invalides. Veuillez réessayer.",
            "domainValidationError": "Entrez des caractères d'entrée valides a-zA-Z0-9@._-",
            "usernameValidationError": "Entrez des caractères d'entrée valides a-zA-Z0-9@._-",
            "passwordValidationError": "Entrez des caractères d'entrée valides a-zA-Z0-9@._-"
        },
        
        // Page Tableau de Bord
        "dashboard": {
            "title": "Bientôt Disponible !!",
            "subtitle": "Travail en Cours", 
            "message": "Quelque chose d'excitant est en construction ! Restez connectés — nous l'annoncerons bientôt.",
            "goHome": "Aller à l'Accueil"
        },
        
        // Page Non Trouvée
        "notFound": {
            "title": "Bientôt Disponible !!",
            "subtitle": "Travail en Cours",
            "message": "Quelque chose d'excitant est en construction ! Restez connectés — nous l'annoncerons bientôt.",
            "goHome": "Aller à l'Accueil"
        },
        
        // Navigation d'En-tête
        "header": {
            "dashboard": "Tableau de Bord",
            "logout": "Déconnexion"
        }
    },
    
    // Espace de noms du module Identité
    "identity": {
        // Navigation et fil d'Ariane
        "breadcrumb": {
            "identity": "Identité",
            "identityList": "Liste d'Identités",
            "identityDetails": "Détails d'Identité",
            "profile": "Profil",
            "profileDetails": "Détails du Profil"
        },
        
        // Titres de pages
        "pageTitle": {
            "identityList": "Gestion des Identités",
            "identityDetails": "Détails d'Identité",
            "profileDetails": "Détails du Profil",
            "dashboard": "Tableau de Bord Identité"
        },
        
        // Page Liste d'Identités
        "identityList": {
            "title": "Liste d'Identités",
            "identityDetails": "Détails d'Identité",
            "noIdentitiesFound": "Aucune identité trouvée",
            "createIdentity": "Créer une Identité",
            "searchIdentities": "Rechercher des identités..."
        },
        
        // Page Détails d'Identité
        "identityDetails": {
            "title": "Détails d'Identité", 
            "value": "Valeur",
            "incrementBy5": "Incrémenter de 5",
            "generalInfo": "Informations Générales",
            "permissions": "Autorisations",
            "roles": "Rôles"
        },
        
        // Page Détails du Profil
        "profileDetails": {
            "title": "Détails du Profil",
            "personalInfo": "Informations Personnelles",
            "preferences": "Préférences",
            "securitySettings": "Paramètres de Sécurité"
        }
    },
    
    // Espace de noms du module Réseau  
    "network": {
        // Navigation et fil d'Ariane
        "breadcrumb": {
            "network": "Réseau",
            "networkList": "Liste des Réseaux", 
            "networkDetails": "Détails du Réseau",
            "subnets": "Sous-réseaux",
            "routers": "Routeurs"
        },
        
        // Titres de pages
        "pageTitle": {
            "networkList": "Gestion des Réseaux",
            "networkDetails": "Détails du Réseau",
            "dashboard": "Tableau de Bord Réseau"
        },
        
        // Page Liste des Réseaux
        "networkList": {
            "title": "Liste des Réseaux",
            "networkDetails": "Détails du Réseau",
            "noNetworksFound": "Aucun réseau trouvé",
            "createNetwork": "Créer un Réseau",
            "searchNetworks": "Rechercher des réseaux..."
        },
        
        // Page Détails du Réseau
        "networkDetails": {
            "title": "Détails du Réseau",
            "value": "Valeur", 
            "incrementBy5": "Incrémenter de 5",
            "networkInfo": "Informations Réseau",
            "subnets": "Sous-réseaux",
            "ports": "Ports",
            "topology": "Topologie Réseau"
        },
        
        // Termes Réseau Communs
        "common": {
            "ipAddress": "Adresse IP",
            "subnet": "Sous-réseau",
            "gateway": "Passerelle", 
            "dns": "DNS",
            "dhcp": "DHCP",
            "vlan": "VLAN",
            "bandwidth": "Bande Passante"
        }
    }
}

export default LabelKeyConfig;