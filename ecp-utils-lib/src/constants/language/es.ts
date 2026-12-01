const LabelKeyConfig = {
    "common": {
        "actions": "Acciones",
        "status": "Estado",
        "age": "Edad",
        "running": "En ejecución",
        "blocked": "Bloqueado",
        "failed": "Fallido",
        "action1": "Acción 1",
        "action2": "Acción 2",
        "action3": "Acción 3",
        "action4": "Acción 4",
        "save": "Guardar",
        "cancel": "Cancelar",
        "delete": "Eliminar",
        "edit": "Editar",
        "create": "Crear",
        "update": "Actualizar",
        "refresh": "Actualizar",
        "back": "Atrás"
    },
    "designSystem": {
        "header": {
            "dashboard": "Panel de Control",
            "compute": "Computación",
            "storage": "Almacenamiento",
            "containerInfra": "Infraestructura de Contenedores",
            "network": "Red",
            "orchestration": "Orquestación",
            "share": "Compartir",
            "backups": "Respaldos",
            "identityAccess": "Identidad y Acceso",
            "instance": "Instancia",
            "instanceDescription": "Lanzar y gestionar máquina virtual.",
            "image": "Imagen",
            "imageDescription": "Crear y gestionar máquina virtual.",
            "keyPair": "Par de Claves",
            "keyPairDescription": "Gestionar pares de claves SSH.",
            "serverGroups": "Grupos de Servidores",
            "serverGroupsDescription": "Organizar y gestionar grupos de servidores.",
            "containers": "Contenedores",
            "containersDescription": "Gestionar y asignar almacenamiento.",
            "clusters": "Clústeres",
            "clustersTemplates": "Plantillas de Clústeres",
            "networks": "Redes",
            "securityGroups": "Grupos de Seguridad",
            "routers": "Enrutadores",
            "loadBalancers": "Balanceadores de Carga",
            "floatingIps": "IPs Flotantes",
            "trunks": "Troncales",
            "stacks": "Pilas",
            "resourceTypes": "Tipos de Recursos",
            "templateVersions": "Versiones de Plantillas",
            "templatesGenerator": "Generador de Plantillas",
            "shares": "Recursos Compartidos",
            "shareSnapshots": "Instantáneas Compartidas",
            "shareServices": "Servicios Compartidos",
            "shareGroups": "Grupos Compartidos",
            "shareGroupsSnapshots": "Instantáneas de Grupos Compartidos",
            "workLoads": "Cargas de Trabajo",
            "setting": "Configuración",
            "projects": "Proyectos",
            "applicationCredentials": "Credenciales de Aplicación",
            "selectProject": "Seleccionar Proyecto",
            "search": "Buscar",
            "accountSettings": "Configuración de cuenta",
            "region": "REGIÓN",
            "regionValue": "EE.UU.-Norte",
            "domain": "DOMINIO",
            "domainValue": "Portal-DEV",
            "userSettings": "Configuración de Usuario",
            "help": "Ayuda",
            "alphaRcFile": "Archivo Alpha RC",
            "logout": "Cerrar Sesión"
        }
    },
    "compute": {
        "breadcrumb": {
            "compute": "Computación",
            "instance": "Instancia",
            "serverGroups": "Grupos de Servidores"
        },
        "pageTitle": {
            "instanceListTitle": "Instancia",
            "serverGroupsTitle": "Grupos de Servidores",
            "instanceDetailsTitle": "Detalles de Instancia",
            "createInstanceTitle": "Crear Instancia",
            "consoleTitle": "Consola",
            "logTitle": "Registro",
            "actionLogTitle": "Registro de Acciones",
            "overviewTitle": "Resumen",
            "interfaceTitle": "Interfaz"
        },
        "serverGroups": {
            "name": "Nombre",
            "id": "ID",
            "policy": "Política",
            "createServerGroup": "Crear Grupo de Servidores",
            "serverGroupName": "Nombre del Grupo de Servidores",
            "affinity": "Afinidad",
            "antiAffinity": "Anti-Afinidad"
        },
        "instanceCreate": {
            "createCompute": "Crear computación",
            "firstName": "Nombre",
            "lastName": "Apellido",
            "submit": "Enviar"
        },
        "instanceDetails": {
            "name": "Nombre",
            "incrementBy5": "Incrementar en 5"
        },
        "console": {
            "console": "Consola",
            "fullConsole": "Consola Completa",
            "openFullConsole": "Abrir Consola Completa"
        },
        "log": {
            "log": "Registro",
            "fullLog": "Registro Completo",
            "openFullLog": "Abrir Registro Completo",
            "instanceConsoleLog": "Registro de Consola de Instancia",
            "lines": "Líneas",
            "goToFullLog": "IR AL REGISTRO COMPLETO",
            "back": "Atrás"
        },
        "actionLog": {
            "actionLog": "Registro de Acciones",
            "requestedId": "ID Solicitado",
            "action": "Acción",
            "startTime": "Hora de Inicio",
            "user": "Usuario",
            "message": "Mensaje"
        },
        "overview": {
            "overview": "RESUMEN",
            "interfaces": "INTERFACES",
            "log": "REGISTRO",
            "console": "CONSOLA",
            "actionLog": "REGISTRO DE ACCIONES",
            "moreActions": "MÁS ACCIONES",
            "details": "DETALLES",
            "specs": "ESPECIFICACIONES",
            "ipAddress": "DIRECCIÓN IP",
            "securityGroups": "GRUPOS DE SEGURIDAD",
            "metadata": "METADATOS",
            "volumeAttached": "VOLUMEN ADJUNTO",
            "name": "Nombre",
            "id": "ID",
            "description": "Descripción",
            "projectId": "ID del Proyecto",
            "availabilityZone": "Zona de Disponibilidad",
            "createdAt": "Creado en",
            "locked": "Bloqueado",
            "flavorName": "Nombre del Tipo",
            "ram": "RAM",
            "disk": "Disco",
            "vcpus": "vCPUs",
            "selectEdit": "Seleccionar Editar",
            "selectDelete": "Seleccionar Eliminar",
            "selectShare": "Seleccionar Compartir",
            "noSpecsData": "No hay datos de especificaciones disponibles.",
            "noIpsFound": "No se encontraron IPs.",
            "noSecurityGroups": "No se encontraron grupos de seguridad.",
            "noMetadata": "No hay metadatos disponibles.",
            "noVolumesAttached": "No hay volúmenes adjuntos.",
            "volume": "Volumen"
        },
        "interface": {
            "interface": "Interfaz",
            "networkInterface": "Interfaz de Red",
            "name": "Nombre",
            "network": "Red",
            "fixedIps": "IPs Fijas",
            "ipAddress": "Dirección IP",
            "macAddress": "Dirección MAC",
            "state": "Estado",
            "networkType": "Tipo de Red",
            "adminState": "Estado Admin"
        },
        "instanceList": {
            "instanceName": "Nombre de Instancia",
            "imageName": "Nombre de Imagen",
            "ipAddress": "Dirección IP",
            "flavor": "Tipo",
            "keyPair": "Par de Claves",
            "availableZone": "Zona Disponible",
            "task": "Tarea",
            "powerState": "Estado de Energía",
            "instancesDashboard": "Panel de Instancias",
            "totalInstances": "Instancias Totales",
            "launchInstance": "LANZAR INSTANCIA"
        }
    },
    "portal": {
        "breadcrumb": {
            "portal": "Portal",
            "dashboard": "Panel de Control"
        },
        "pageTitle": {
            "dashboard": "Panel de Control",
            "login": "Iniciar Sesión",
            "welcome": "Bienvenido al Portal ECP"
        },
        "login": {
            "title": "Iniciar Sesión",
            "domain": "Dominio",
            "username": "Nombre de Usuario",
            "password": "Contraseña",
            "loginButton": "Iniciar Sesión",
            "loginError": "Credenciales inválidas. Por favor intente nuevamente.",
            "domainValidationError": "Ingrese caracteres válidos a-zA-Z0-9@._-",
            "usernameValidationError": "Ingrese caracteres válidos a-zA-Z0-9@._-",
            "passwordValidationError": "Ingrese caracteres válidos a-zA-Z0-9@._-"
        },
        "dashboard": {
            "title": "¡Próximamente!",
            "subtitle": "Trabajo en Progreso",
            "message": "¡Algo emocionante se está construyendo! Mantente atento — lo anunciaremos pronto.",
            "goHome": "Ir al Inicio"
        },
        "notFound": {
            "title": "¡Próximamente!",
            "subtitle": "Trabajo en Progreso",
            "message": "¡Algo emocionante se está construyendo! Mantente atento — lo anunciaremos pronto.",
            "goHome": "Ir al Inicio"
        },
        "header": {
            "dashboard": "Panel de Control",
            "logout": "Cerrar Sesión"
        }
    },
    "identity": {
        "breadcrumb": {
            "identity": "Identidad",
            "identityList": "Lista de Identidades",
            "identityDetails": "Detalles de Identidad",
            "profile": "Perfil",
            "profileDetails": "Detalles del Perfil"
        },
        "pageTitle": {
            "identityList": "Gestión de Identidades",
            "identityDetails": "Detalles de Identidad",
            "profileDetails": "Detalles del Perfil",
            "dashboard": "Panel de Identidad"
        },
        "identityList": {
            "title": "Lista de Identidades",
            "identityDetails": "Detalles de Identidad",
            "noIdentitiesFound": "No se encontraron identidades",
            "createIdentity": "Crear Identidad",
            "searchIdentities": "Buscar identidades..."
        },
        "identityDetails": {
            "title": "Detalles de Identidad",
            "value": "Valor",
            "incrementBy5": "Incrementar en 5",
            "generalInfo": "Información General",
            "permissions": "Permisos",
            "roles": "Roles"
        },
        "profileDetails": {
            "title": "Detalles del Perfil",
            "personalInfo": "Información Personal",
            "preferences": "Preferencias",
            "securitySettings": "Configuración de Seguridad"
        }
    },
    "network": {
        "breadcrumb": {
            "network": "Red",
            "networkList": "Lista de Redes",
            "networkDetails": "Detalles de Red",
            "subnets": "Subredes",
            "routers": "Enrutadores"
        },
        "pageTitle": {
            "networkList": "Gestión de Redes",
            "networkDetails": "Detalles de Red",
            "dashboard": "Panel de Red"
        },
        "networkList": {
            "title": "Lista de Redes",
            "networkDetails": "Detalles de Red",
            "noNetworksFound": "No se encontraron redes",
            "createNetwork": "Crear Red",
            "searchNetworks": "Buscar redes..."
        },
        "networkDetails": {
            "title": "Detalles de Red",
            "value": "Valor",
            "incrementBy5": "Incrementar en 5",
            "networkInfo": "Información de Red",
            "subnets": "Subredes",
            "ports": "Puertos",
            "topology": "Topología de Red"
        },
        "common": {
            "ipAddress": "Dirección IP",
            "subnet": "Subred",
            "gateway": "Puerta de Enlace",
            "dns": "DNS",
            "dhcp": "DHCP",
            "vlan": "VLAN",
            "bandwidth": "Ancho de Banda"
        }
    }
}

export default LabelKeyConfig;