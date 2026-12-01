import React from 'react'
import { useAuth } from '../contexts/AuthContext'
import Logo from './ui/Logo'
import './EcpPulseHeader.css'

// Material UI
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import MenuIcon from '@mui/icons-material/Menu'
import DashboardIcon from '@mui/icons-material/Dashboard'
import EventNoteIcon from '@mui/icons-material/EventNote'
import LogoutIcon from '@mui/icons-material/Logout'

type ThemeItem = { id: number; name: string }

const ThemeDropdown: React.FC<{ themes: ThemeItem[]; current: number; onChange: (id: number) => void }> = ({ themes, current, onChange }) => {
  const [anchor, setAnchor] = React.useState<null | HTMLElement>(null)
  const open = Boolean(anchor)

  const handleOpen = (e: React.MouseEvent<HTMLElement>) => setAnchor(e.currentTarget)
  const handleClose = () => setAnchor(null)

  const handleSelect = (id: number) => {
    onChange(id)
    handleClose()
  }

  return (
    <>
      <Button className="ecp-theme-button" aria-haspopup="true" aria-expanded={open ? 'true' : undefined} onClick={handleOpen} endIcon={<ArrowDropDownIcon sx={{ color: 'var(--header-text)' }} />}>
        Change Theme
      </Button>
      <Menu anchorEl={anchor} open={open} onClose={handleClose} MenuListProps={{ 'aria-label': 'change theme' }}>
        {themes.map(t => (
          <MenuItem key={t.id} selected={t.id === current} onClick={() => handleSelect(t.id)}>
            {t.name}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}

const EcpPulseHeader: React.FC<{ activeView: string; setActiveView: (v: string) => void }> = ({ activeView, setActiveView }) => {
  const { logout, user } = useAuth()

  const [theme, setTheme] = React.useState<number>(() => {
    try { return Number(localStorage.getItem('ecp_theme')) || 1 } catch { return 1 }
  })

  const [customPrimary, setCustomPrimary] = React.useState<string>(() => { try { return localStorage.getItem('ecp_theme_custom_primary') || '#3b82f6' } catch { return '#3b82f6' } })
  const [customSecondary, setCustomSecondary] = React.useState<string>(() => { try { return localStorage.getItem('ecp_theme_custom_secondary') || '#60a5fa' } catch { return '#60a5fa' } })

  React.useEffect(() => {
    const classes = Array.from(document.body.classList).filter(c => c.startsWith('theme-'))
    classes.forEach(c => document.body.classList.remove(c))
    if (theme === 0) {
      // apply custom colors as CSS variables (same set as original implementation)
      document.body.style.setProperty('--primary', customPrimary)
      document.body.style.setProperty('--secondary', customSecondary)
      document.body.style.setProperty('--accent', customPrimary)
      document.body.style.setProperty('--accent-gradient', `linear-gradient(135deg, ${customPrimary}, ${customSecondary})`)
      document.body.style.setProperty('--header-bg', `linear-gradient(135deg, ${customPrimary}, ${customSecondary})`)
      document.body.style.setProperty('--footer-bg', `linear-gradient(135deg, ${customSecondary}, ${customPrimary})`)
      document.body.style.setProperty('--header-text', '#ffffff')
      // set app-level vars so custom theme affects full UI
      document.body.style.setProperty('--card-bg', '#ffffff')
      document.body.style.setProperty('--card-bg-2', '#f8fafc')
      document.body.style.setProperty('--metric-text', '#062031')
      document.body.style.setProperty('--metric-subtext', '#4b6670')
      document.body.style.setProperty('--page-bg', `linear-gradient(135deg,#ffffff, ${customSecondary})`)
      document.body.style.setProperty('--card-border', 'rgba(2,6,23,0.04)')
      document.body.style.setProperty('--brand-color', '#062031')
      document.body.style.setProperty('--text-muted', '#4b6670')
      document.body.style.setProperty('--input-border', '#e6eef8')
      document.body.style.setProperty('--input-bg', '#ffffff')
      document.body.style.setProperty('--sidebar-bg', `linear-gradient(180deg, ${customPrimary}10, ${customSecondary}10)`)
      document.body.style.setProperty('--sidebar-text', '#e6eef8')
      document.body.style.setProperty('--sidebar-icon', customSecondary)
      document.body.style.setProperty('--sidebar-accent', customPrimary)
      try { localStorage.setItem('ecp_theme', String(theme)); localStorage.setItem('ecp_theme_custom_primary', customPrimary); localStorage.setItem('ecp_theme_custom_secondary', customSecondary) } catch {}
    } else {
      // remove any inline custom variables that may have been applied by theme 0
      const propsToRemove = [
        '--primary','--secondary','--accent','--accent-gradient','--header-bg','--footer-bg','--header-text',
        '--card-bg','--card-bg-2','--metric-text','--metric-subtext','--page-bg','--card-border','--brand-color',
        '--text-muted','--input-border','--input-bg','--sidebar-bg','--sidebar-text','--sidebar-icon','--sidebar-accent'
      ]
      propsToRemove.forEach(p => document.body.style.removeProperty(p))
      document.body.classList.add(`theme-${theme}`)
      try { localStorage.setItem('ecp_theme', String(theme)) } catch {}
    }
  }, [theme, customPrimary, customSecondary])

  const themes = [
    { id: 0, name: 'Custom' },
    { id: 1, name: 'ECP Portal (Default)' },
    { id: 2, name: 'Dark' },
    { id: 3, name: 'Forest' },
    { id: 4, name: 'Sunset' },
    { id: 5, name: 'Violet' },
    { id: 6, name: 'Slate' },
    { id: 7, name: 'Aqua' },
    { id: 8, name: 'Crimson' },
    { id: 9, name: 'Lavender' },
    { id: 10, name: 'Sky' }
  ]

  const [menuAnchor, setMenuAnchor] = React.useState<null | HTMLElement>(null)
  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>) => setMenuAnchor(e.currentTarget)
  const handleMenuClose = () => setMenuAnchor(null)

  return (
    <>
      <AppBar position="fixed" className="ecp-top-header" sx={{ background: 'var(--header-bg)', color: 'var(--header-text)' }}>
        <Toolbar className="ecp-header-inner" sx={{ justifyContent: 'space-between', maxWidth: 2200, margin: '0 auto', width: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Logo size={36} />
            </div>
            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '-0.02em', fontFamily: 'Inter, Roboto, Arial, Helvetica, sans-serif', fontSize: '1.125rem', color: 'var(--header-text)' }}>ECP Pulse</Typography>

            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', ml: 1 }}>
              <Button onClick={() => setActiveView('dashboard')} disabled={false} sx={{ color: 'white', height: 52, width: 72, minWidth: 72, margin: '2px', padding: 0, textTransform: 'none', flexDirection: 'column', '&:hover': { color: '#52A5CF' } }} className={activeView === 'dashboard' ? 'active menu-flex' : 'menu-flex'}>
                <Box sx={{ height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><DashboardIcon /></Box>
                <Box sx={{ height: 24, fontSize: '0.625rem', lineHeight: '12px' }}>Dashboard</Box>
              </Button>

              <Button onClick={() => setActiveView('detailed')} sx={{ color: 'white', height: 52, width: 72, minWidth: 72, margin: '2px', padding: 0, textTransform: 'none', flexDirection: 'column', '&:hover': { color: '#52A5CF' } }} className={activeView === 'detailed' ? 'active menu-flex' : 'menu-flex'}>
                <Box sx={{ height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><EventNoteIcon /></Box>
                <Box sx={{ height: 24, fontSize: '0.625rem', lineHeight: '12px' }}>Events Explorer</Box>
              </Button>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ThemeDropdown themes={themes} current={theme} onChange={(id: number) => setTheme(id)} />
            {theme === 0 && (
              <Box sx={{ display: 'inline-flex', gap: 1, alignItems: 'center', ml: 1 }}>
                <input aria-label="Primary color" type="color" value={customPrimary} onChange={(e) => setCustomPrimary(e.target.value)} />
                <input aria-label="Secondary color" type="color" value={customSecondary} onChange={(e) => setCustomSecondary(e.target.value)} />
              </Box>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 1 }}>
              <Avatar sx={{ width: 36, height: 36 }}>{user ? String(user).charAt(0).toUpperCase() : '?'}</Avatar>
              <Typography sx={{ fontWeight: 700 }}>{user}</Typography>
              <Button className="ecp-logout-button" startIcon={<LogoutIcon />} onClick={() => { if (window.confirm('Are you sure you want to logout?')) logout() }} color="inherit">Logout</Button>
              <IconButton sx={{ display: { xs: 'flex', sm: 'none' }, alignSelf: 'center', ml: 1 }} color="inherit" onClick={handleMenuOpen} aria-label="open menu"><MenuIcon /></IconButton>
            </Box>
          </Box>
        </Toolbar>
        <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}>
          <MenuItem onClick={() => { setActiveView('dashboard'); handleMenuClose() }}>Dashboard</MenuItem>
          <MenuItem onClick={() => { setActiveView('detailed'); handleMenuClose() }}>Events Explorer</MenuItem>
        </Menu>
      </AppBar>
      <Toolbar />
    </>
  )
}

export default EcpPulseHeader
