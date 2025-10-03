import React, { useState } from 'react';
import usePagedList from '../hooks/usePagedList';
import axiosInstance from '../api/axiosConfig';
import PageHeader from '../components/common/PageHeader';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import { Users, RefreshCw, Filter, Edit3, ShieldAlert, Plus, Eye, UserPlus, Trash2 } from 'lucide-react';

// Gestión de Propietarios (Admin) según documentación API
// Endpoints usados: GET /propietarios/ , PATCH /propietarios/{id}/

const PropietariosPage = () => {
  const { items, loading, error, page, setPage, count, setFilter, filters, refresh, updateItem } = usePagedList({
    endpoint: '/propietarios/',
    pageSize: 20,
    initialFilters: { restringido_por_mora: '', search: '' }
  });

  const [showFilters, setShowFilters] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showDetails, setShowDetails] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState({ meses_mora: 0, restringido_por_mora: false });
  const [feedback, setFeedback] = useState(null);

  // Estado para formulario de creación
  const [createData, setCreateData] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    documento_identidad: '',
    telefono: ''
  });

  const openEdit = (prop) => {
    setEditing(prop);
    setEditData({
      meses_mora: prop.meses_mora || 0,
      restringido_por_mora: !!prop.restringido_por_mora
    });
  };

  const openDetails = (prop) => {
    setShowDetails(prop);
  };

  const openDelete = (prop) => {
    setDeleting(prop);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    setFeedback(null);
    
    try {
      await axiosInstance.delete(`/propietarios/${deleting.id}/`);
      
      setFeedback({ type: 'success', message: 'Propietario eliminado exitosamente' });
      refresh(); // Refrescar la lista
      
      setTimeout(() => {
        setDeleting(null);
        setFeedback(null);
      }, 1500);
      
    } catch (err) {
      const errorData = err.response?.data;
      let errorMessage = 'Error al eliminar propietario';
      
      if (errorData) {
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else {
          // Extraer el primer error de los campos
          const firstError = Object.values(errorData)[0];
          if (Array.isArray(firstError)) {
            errorMessage = firstError[0];
          } else if (typeof firstError === 'string') {
            errorMessage = firstError;
          }
        }
      }
      
      setFeedback({ type: 'error', message: errorMessage });
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    
    try {
      const payload = {
        user_data: {
          username: createData.username,
          email: createData.email,
          password: createData.password,
          first_name: createData.first_name,
          last_name: createData.last_name
        },
        documento_identidad: createData.documento_identidad,
        telefono: createData.telefono
      };
      
      const response = await axiosInstance.post('/propietarios/', payload);
      
      // Agregar el nuevo propietario a la lista
      refresh(); // Refrescar la lista completa
      
      setFeedback({ type: 'success', message: 'Propietario creado exitosamente' });
      
      // Limpiar formulario
      setCreateData({
        username: '',
        email: '',
        password: '',
        first_name: '',
        last_name: '',
        documento_identidad: '',
        telefono: ''
      });
      
      setTimeout(() => {
        setShowCreateForm(false);
        setFeedback(null);
      }, 1500);
      
    } catch (err) {
      const errorData = err.response?.data;
      let errorMessage = 'Error al crear propietario';
      
      if (errorData) {
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else {
          // Extraer el primer error de los campos
          const firstError = Object.values(errorData)[0];
          if (Array.isArray(firstError)) {
            errorMessage = firstError[0];
          } else if (typeof firstError === 'string') {
            errorMessage = firstError;
          }
        }
      }
      
      setFeedback({ type: 'error', message: errorMessage });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true); setFeedback(null);
    try {
      const payload = {
        meses_mora: editData.meses_mora,
        restringido_por_mora: editData.restringido_por_mora
      };
      const response = await axiosInstance.patch(`/propietarios/${editing.id}/`, payload);
      updateItem(editing.id, response.data);
      setFeedback({ type: 'success', message: 'Propietario actualizado' });
      setTimeout(() => { setEditing(null); setFeedback(null); }, 1000);
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.detail || 'Error al actualizar' });
    } finally { setSaving(false); }
  };

  const columns = [
    {
      key: 'id',
      header: 'ID',
      render: (v) => <span className="text-white/70 text-xs">{v}</span>
    },
    {
      key: 'user',
      header: 'Usuario/Email',
      render: (_, row) => (
        <div>
          <p className="font-medium text-sm">{row.user?.username || '—'}</p>
          <p className="text-xs text-white/50">{row.user?.email}</p>
        </div>
      )
    },
    {
      key: 'nombres',
      header: 'Nombres',
      render: (_, row) => (
        <span className="font-medium">{row.user?.first_name || '—'}</span>
      )
    },
    {
      key: 'apellidos',
      header: 'Apellidos',
      render: (_, row) => (
        <span className="font-medium">{row.user?.last_name || '—'}</span>
      )
    },
    {
      key: 'documento_identidad',
      header: 'Documento',
      render: (v) => v || '—'
    },
    {
      key: 'telefono',
      header: 'Teléfono',
      render: (v) => v || '—'
    },
    {
      key: 'meses_mora',
      header: 'Meses Mora',
      render: (v) => (
        <span className={v > 0 ? 'text-amber-300 font-semibold' : 'text-white/70'}>{v}</span>
      )
    },
    {
      key: 'restringido_por_mora',
      header: 'Restricción',
      render: (v) => v ? <Badge variant="error">Restringido</Badge> : <Badge variant="success">Activo</Badge>
    },
    {
      key: 'actions',
      header: 'Acciones',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (_, row) => (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="xs" icon={Eye} onClick={() => openDetails(row)} title="Ver detalles" />
          <Button variant="secondary" size="xs" icon={Edit3} onClick={() => openEdit(row)} title="Editar mora" />
          <Button variant="danger" size="xs" icon={Trash2} onClick={() => openDelete(row)} title="Eliminar propietario" />
        </div>
      )
    }
  ];

  const headerActions = (
    <div className="flex gap-2">
      <Button variant="primary" icon={Plus} onClick={() => setShowCreateForm(true)}>
        Nuevo Propietario
      </Button>
      <Button variant="secondary" icon={Filter} onClick={() => setShowFilters(v => !v)}>
        Filtros
      </Button>
      <Button variant="secondary" icon={RefreshCw} onClick={refresh}>
        Refrescar
      </Button>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Propietarios"
        description="Listado y control de estado de mora"
        icon={Users}
        actions={headerActions}
      />

      {showFilters && (
        <div className="card-minimal p-4 space-y-4 animate-slide-down">
          <div className="grid md:grid-cols-4 gap-4">
            <Input
              label="Buscar (username/email)"
              value={filters.search || ''}
              onChange={(e) => setFilter('search', e.target.value)}
              placeholder="Buscar..."
            />
            <select
              className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={filters.restringido_por_mora}
              onChange={(e) => setFilter('restringido_por_mora', e.target.value)}
            >
              <option value="">Restricción (Todos)</option>
              <option value="true">Restringidos</option>
              <option value="false">No restringidos</option>
            </select>
          </div>
        </div>
      )}

      {error && (
        <div className="alert-error">{error}</div>
      )}

      <Table
        columns={columns}
        data={items}
        loading={loading}
        emptyMessage="No hay propietarios registrados"
        className="bg-black text-white/90 border border-white/20 rounded-lg"
      />


      {/* Paginación simple */}
      {count > 20 && (
        <div className="flex justify-end gap-2 items-center text-white/60 text-sm">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</Button>
          <span>Página {page}</span>
          <Button variant="secondary" disabled={(page * 20) >= count} onClick={() => setPage(page + 1)}>Siguiente</Button>
        </div>
      )}

      <Modal
        isOpen={!!editing}
        onClose={() => { setEditing(null); setFeedback(null); }}
        title={editing ? `Editar Mora - ${editing.user?.username}` : ''}
        size="sm"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            {feedback && (
              <div className={feedback.type === 'success' ? 'alert-success' : 'alert-error'}>
                {feedback.message}
              </div>
            )}
            <div>
              <label className="block text-white/60 text-sm mb-1">Meses en mora</label>
              <input
                type="number"
                min={0}
                value={editData.meses_mora}
                onChange={(e) => setEditData(d => ({ ...d, meses_mora: Number(e.target.value) }))}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                id="restriccion"
                type="checkbox"
                checked={editData.restringido_por_mora}
                onChange={(e) => setEditData(d => ({ ...d, restringido_por_mora: e.target.checked }))}
                className="w-4 h-4 accent-blue-500"
              />
              <label htmlFor="restriccion" className="text-white/80 text-sm flex items-center gap-1">
                <ShieldAlert className="w-4 h-4" /> Restringido por mora
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditing(null)} disabled={saving}>Cancelar</Button>
              <Button type="submit" loading={saving}>Guardar</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal Crear Propietario */}
      <Modal
        isOpen={showCreateForm}
        onClose={() => { setShowCreateForm(false); setFeedback(null); }}
        title="Crear Nuevo Propietario"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-5">
          {feedback && showCreateForm && (
            <div className={feedback.type === 'success' ? 'alert-success' : 'alert-error'}>
              {feedback.message}
            </div>
          )}
          
          <div className="space-y-4">
            <h4 className="text-white font-medium flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              Datos de Usuario
            </h4>
            
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Usuario *"
                value={createData.username}
                onChange={(e) => setCreateData(d => ({ ...d, username: e.target.value }))}
                placeholder="nombre_usuario"
                required
              />
              <Input
                label="Email *"
                type="email"
                value={createData.email}
                onChange={(e) => setCreateData(d => ({ ...d, email: e.target.value }))}
                placeholder="usuario@ejemplo.com"
                required
              />
              <Input
                label="Contraseña *"
                type="password"
                value={createData.password}
                onChange={(e) => setCreateData(d => ({ ...d, password: e.target.value }))}
                placeholder="Mínimo 8 caracteres"
                required
              />
              <Input
                label="Documento *"
                value={createData.documento_identidad}
                onChange={(e) => setCreateData(d => ({ ...d, documento_identidad: e.target.value }))}
                placeholder="Número de documento"
                required
              />
              <Input
                label="Nombres"
                value={createData.first_name}
                onChange={(e) => setCreateData(d => ({ ...d, first_name: e.target.value }))}
                placeholder="Nombres"
              />
              <Input
                label="Apellidos"
                value={createData.last_name}
                onChange={(e) => setCreateData(d => ({ ...d, last_name: e.target.value }))}
                placeholder="Apellidos"
              />
              <Input
                label="Teléfono"
                value={createData.telefono}
                onChange={(e) => setCreateData(d => ({ ...d, telefono: e.target.value }))}
                placeholder="Máximo 15 caracteres"
                maxLength={15}
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => setShowCreateForm(false)} 
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              Crear Propietario
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Ver Detalles */}
      <Modal
        isOpen={!!showDetails}
        onClose={() => setShowDetails(null)}
        title={showDetails ? `Detalles - ${showDetails.user?.username}` : ''}
        size="lg"
      >
        {showDetails && (
          <div className="space-y-6 text-sm text-white/80">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-white font-medium border-b border-white/20 pb-2">
                  Información Personal
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-white/50 mb-1">Nombre Completo</label>
                    <p>{showDetails.user?.first_name && showDetails.user?.last_name 
                        ? `${showDetails.user.first_name} ${showDetails.user.last_name}` 
                        : 'No especificado'}</p>
                  </div>
                  <div>
                    <label className="block text-white/50 mb-1">Documento</label>
                    <p>{showDetails.documento_identidad || 'No especificado'}</p>
                  </div>
                  <div>
                    <label className="block text-white/50 mb-1">Teléfono</label>
                    <p>{showDetails.telefono || 'No especificado'}</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-white font-medium border-b border-white/20 pb-2">
                  Información de Cuenta
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-white/50 mb-1">Usuario</label>
                    <p>{showDetails.user?.username || 'No especificado'}</p>
                  </div>
                  <div>
                    <label className="block text-white/50 mb-1">Email</label>
                    <p>{showDetails.user?.email || 'No especificado'}</p>
                  </div>
                  <div>
                    <label className="block text-white/50 mb-1">Estado de Cuenta</label>
                    <p>{showDetails.user?.is_active ? 'Activa' : 'Inactiva'}</p>
                  </div>
                  <div>
                    <label className="block text-white/50 mb-1">Fecha de Registro</label>
                    <p>{showDetails.created_at 
                        ? new Date(showDetails.created_at).toLocaleDateString('es-ES') 
                        : 'No disponible'}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="border-t border-white/20 pt-4">
              <h4 className="text-white font-medium mb-3">Estado Financiero</h4>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white/5 rounded-lg p-3">
                  <label className="block text-white/50 text-xs mb-1">Meses en Mora</label>
                  <p className={`font-medium ${showDetails.meses_mora > 0 ? 'text-amber-300' : 'text-green-400'}`}>
                    {showDetails.meses_mora || 0}
                  </p>
                </div>
                <div className="bg-white/5 rounded-lg p-3">
                  <label className="block text-white/50 text-xs mb-1">Estado</label>
                  <p>
                    {showDetails.restringido_por_mora 
                      ? <Badge variant="error">Restringido</Badge>
                      : <Badge variant="success">Activo</Badge>}
                  </p>
                </div>
                <div className="bg-white/5 rounded-lg p-3">
                  <label className="block text-white/50 text-xs mb-1">Última Actualización</label>
                  <p className="text-xs">
                    {showDetails.updated_at 
                      ? new Date(showDetails.updated_at).toLocaleDateString('es-ES')
                      : 'No disponible'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <Button 
                variant="secondary" 
                icon={Edit3} 
                onClick={() => {
                  setShowDetails(null);
                  openEdit(showDetails);
                }}
              >
                Editar Mora
              </Button>
              <Button variant="secondary" onClick={() => setShowDetails(null)}>
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Eliminar Propietario */}
      <Modal
        isOpen={!!deleting}
        onClose={() => { setDeleting(null); setFeedback(null); }}
        title="Confirmar Eliminación"
        size="md"
      >
        {deleting && (
          <div className="space-y-4">
            {feedback && (
              <div className={feedback.type === 'success' ? 'alert-success' : 'alert-error'}>
                {feedback.message}
              </div>
            )}
            
            <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <ShieldAlert className="w-6 h-6 text-red-400 flex-shrink-0" />
              <div>
                <h4 className="text-red-300 font-medium">¡Atención! Esta acción es irreversible</h4>
                <p className="text-white/70 text-sm mt-1">
                  Se eliminará permanentemente el propietario y toda su información asociada.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-white font-medium">
                ¿Estás seguro de que quieres eliminar a este propietario?
              </p>
              <div className="bg-white/5 p-3 rounded-lg">
                <p className="text-white/90">
                  <span className="font-medium">Nombre:</span> {deleting.nombre_completo || deleting.user?.username}
                </p>
                <p className="text-white/70 text-sm">
                  <span className="font-medium">Email:</span> {deleting.user?.email}
                </p>
                <p className="text-white/70 text-sm">
                  <span className="font-medium">Documento:</span> {deleting.documento_identidad}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button 
                variant="secondary" 
                onClick={() => setDeleting(null)}
                disabled={saving}
              >
                Cancelar
              </Button>
              <Button 
                variant="danger" 
                onClick={handleDelete}
                loading={saving}
                icon={Trash2}
              >
                Eliminar Propietario
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PropietariosPage;
