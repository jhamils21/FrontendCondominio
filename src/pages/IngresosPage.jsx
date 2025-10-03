import React, { useState } from 'react';
import usePagedList from '../hooks/usePagedList';
import axiosInstance from '../api/axiosConfig';
import PageHeader from '../components/common/PageHeader';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import Select from '../components/common/Select';
import { TrendingUp, RefreshCw, Filter, Plus, Eye, PencilLine, DollarSign } from 'lucide-react';

// Página de Ingresos
// Gestión de ingresos del condominio (mantenimiento, multas, cuotas especiales, etc.)

// Utilidades
const formatCurrency = (v) => `$${Number(v || 0).toFixed(2)}`;
const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('es-ES');
};

const IngresosPage = () => {
  // Hook principal para listado paginado
  const { items, loading, error, page, setPage, count, setFilter, filters, refresh, updateItem, addItem } = usePagedList({
    endpoint: '/ingresos/',
    pageSize: 20,
    initialFilters: { tipo: '', estado: '', mes: '' }
  });

  // Estados UI
  const [showFilters, setShowFilters] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [selected, setSelected] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [loadingDetalle, setLoadingDetalle] = useState(false);
  const [editing, setEditing] = useState(false);

  // Datos formulario
  const [formData, setFormData] = useState({
    concepto: '',
    monto: '',
    tipo: 'mantenimiento',
    fecha: '',
    propietario: '',
    observaciones: ''
  });

  const [editData, setEditData] = useState({
    concepto: '',
    monto: '',
    observaciones: ''
  });

  // Cargar detalle de un ingreso
  const loadDetalle = async (ingreso) => {
    setSelected(ingreso);
    setDetalle(null);
    setFeedback(null);
    setLoadingDetalle(true);
    try {
      const resp = await axiosInstance.get(`/ingresos/${ingreso.id}/`);
      setDetalle(resp.data);
      setEditData({ 
        concepto: resp.data.concepto || '', 
        monto: resp.data.monto || '', 
        observaciones: resp.data.observaciones || '' 
      });
    } catch (err) {
      setDetalle(ingreso);
      setFeedback({ type: 'error', message: 'No se pudo cargar detalle completo (vista parcial).' });
    } finally { 
      setLoadingDetalle(false); 
    }
  };

  // Crear ingreso
  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true); 
    setFeedback(null);
    try {
      const payload = {
        concepto: formData.concepto,
        monto: formData.monto,
        tipo: formData.tipo,
        fecha: formData.fecha,
        propietario: formData.propietario ? Number(formData.propietario) : null,
        observaciones: formData.observaciones || ''
      };
      
      const response = await axiosInstance.post('/ingresos/', payload);
      addItem(response.data);
      setFeedback({ type: 'success', message: 'Ingreso creado correctamente.' });
      setFormData({ concepto: '', monto: '', tipo: 'mantenimiento', fecha: '', propietario: '', observaciones: '' });
      setTimeout(() => { setShowForm(false); setFeedback(null); }, 1500);
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.detail || 'Error al crear ingreso' });
    } finally { 
      setSaving(false); 
    }
  };

  // Editar ingreso
  const handleEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        concepto: editData.concepto,
        monto: editData.monto,
        observaciones: editData.observaciones
      };
      
      const response = await axiosInstance.patch(`/ingresos/${detalle.id}/`, payload);
      updateItem(detalle.id, response.data);
      setDetalle(response.data);
      setFeedback({ type: 'success', message: 'Ingreso actualizado.' });
      setEditing(false);
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.detail || 'Error al actualizar' });
    } finally { 
      setSaving(false); 
    }
  };

  // Columnas listado principal
  const columns = [
    { key: 'id', header: 'ID', render: (v) => <span className="text-xs text-white/60">{v}</span> },
    { key: 'concepto', header: 'Concepto', render: (v) => v || '—' },
    { key: 'tipo', header: 'Tipo', render: (v) => {
      const tipos = {
        mantenimiento: <Badge variant="info">Mantenimiento</Badge>,
        multa: <Badge variant="warning">Multa</Badge>,
        cuota_especial: <Badge variant="success">Cuota Especial</Badge>,
        otros: <Badge variant="secondary">Otros</Badge>
      };
      return tipos[v] || <Badge variant="secondary">{v}</Badge>;
    }},
    { key: 'monto', header: 'Monto', render: (v) => formatCurrency(v) },
    { key: 'fecha', header: 'Fecha', render: (v) => formatDate(v) },
    { key: 'propietario_nombre', header: 'Propietario', render: (v) => v || 'General' },
    { key: 'actions', header: 'Acciones', className: 'text-right', cellClassName: 'text-right', render: (_, row) => (
      <div className="flex justify-end gap-2">
        <Button variant="secondary" size="xs" icon={Eye} onClick={() => loadDetalle(row)} title="Ver" />
        <Button variant="secondary" size="xs" icon={PencilLine} onClick={() => { loadDetalle(row); setEditing(true); }} title="Editar" />
      </div>
    )}
  ];

  const headerActions = (
    <div className="flex gap-2 flex-wrap">
      <Button variant="primary" icon={Plus} onClick={() => { setShowForm(true); setFeedback(null); }}>Nuevo Ingreso</Button>
      <Button variant="secondary" icon={Filter} onClick={() => setShowFilters(v => !v)}>Filtros</Button>
      <Button variant="secondary" icon={RefreshCw} onClick={refresh}>Refrescar</Button>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Ingresos"
        description="Gestión de ingresos del condominio"
        icon={TrendingUp}
        actions={headerActions}
      />

      {showFilters && (
        <div className="card-minimal p-4 space-y-4 animate-slide-down">
          <div className="grid md:grid-cols-4 gap-4">
            <Select
              label="Tipo"
              value={filters.tipo}
              onChange={(e) => setFilter('tipo', e.target.value)}
              options={[
                { value: '', label: 'Todos' },
                { value: 'mantenimiento', label: 'Mantenimiento' },
                { value: 'multa', label: 'Multa' },
                { value: 'cuota_especial', label: 'Cuota Especial' },
                { value: 'otros', label: 'Otros' }
              ]}
            />
            <Input
              label="Mes"
              type="month"
              value={filters.mes || ''}
              onChange={(e) => setFilter('mes', e.target.value)}
            />
            <Input
              label="Propietario ID"
              value={filters.propietario_id || ''}
              onChange={(e) => setFilter('propietario_id', e.target.value)}
              placeholder="ID"
            />
            <Select
              label="Estado"
              value={filters.estado}
              onChange={(e) => setFilter('estado', e.target.value)}
              options={[
                { value: '', label: 'Todos' },
                { value: 'pendiente', label: 'Pendiente' },
                { value: 'pagado', label: 'Pagado' }
              ]}
            />
          </div>
        </div>
      )}

      {feedback && !showForm && !selected && (
        <div className={feedback.type === 'success' ? 'alert-success' : 'alert-error'}>{feedback.message}</div>
      )}
      {error && <div className="alert-error">{error}</div>}

      <Table
        columns={columns}
        data={items}
        loading={loading}
        emptyMessage="No hay ingresos registrados"
      />

      {count > 20 && (
        <div className="flex justify-end gap-2 items-center text-white/60 text-sm">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</Button>
          <span>Página {page}</span>
          <Button variant="secondary" disabled={(page * 20) >= count} onClick={() => setPage(page + 1)}>Siguiente</Button>
        </div>
      )}

      {/* Modal Crear */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="Crear Ingreso"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-5">
          {feedback && showForm && (
            <div className={feedback.type === 'success' ? 'alert-success' : 'alert-error'}>{feedback.message}</div>
          )}
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Concepto"
              value={formData.concepto}
              onChange={(e) => setFormData(d => ({ ...d, concepto: e.target.value }))}
              placeholder="Descripción del ingreso"
              required
            />
            <Input
              label="Monto"
              type="number"
              step="0.01"
              value={formData.monto}
              onChange={(e) => setFormData(d => ({ ...d, monto: e.target.value }))}
              placeholder="0.00"
              required
            />
            <Select
              label="Tipo"
              value={formData.tipo}
              onChange={(e) => setFormData(d => ({ ...d, tipo: e.target.value }))}
              options={[
                { value: 'mantenimiento', label: 'Mantenimiento' },
                { value: 'multa', label: 'Multa' },
                { value: 'cuota_especial', label: 'Cuota Especial' },
                { value: 'otros', label: 'Otros' }
              ]}
              required
            />
            <Input
              label="Fecha"
              type="date"
              value={formData.fecha}
              onChange={(e) => setFormData(d => ({ ...d, fecha: e.target.value }))}
              required
            />
            <Input
              label="Propietario ID (opcional)"
              value={formData.propietario}
              onChange={(e) => setFormData(d => ({ ...d, propietario: e.target.value }))}
              placeholder="Solo si es específico"
            />
            <div className="md:col-span-2 flex flex-col">
              <label className="block text-white/60 text-sm mb-1">Observaciones</label>
              <textarea
                value={formData.observaciones}
                onChange={(e) => setFormData(d => ({ ...d, observaciones: e.target.value }))}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 min-h-[90px]"
                placeholder="Detalles adicionales"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)} disabled={saving}>Cancelar</Button>
            <Button type="submit" loading={saving}>Crear</Button>
          </div>
        </form>
      </Modal>

      {/* Modal Detalle */}
      <Modal
        isOpen={!!selected}
        onClose={() => { setSelected(null); setDetalle(null); setEditing(false); }}
        title={selected ? `Ingreso #${selected.id}` : ''}
        size="lg"
      >
        {loadingDetalle && <div className="py-8 text-center text-white/70">Cargando detalles...</div>}
        {feedback && selected && (
          <div className={feedback.type === 'success' ? 'alert-success' : 'alert-error'}>{feedback.message}</div>
        )}
        {detalle && (
          <div className="space-y-6 text-sm text-white/80">
            {/* Resumen */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-white/50 mb-1">Concepto</label>
                <p>{detalle.concepto || '—'}</p>
              </div>
              <div>
                <label className="block text-white/50 mb-1">Monto</label>
                <p className="text-green-400 font-medium">{formatCurrency(detalle.monto)}</p>
              </div>
              <div>
                <label className="block text-white/50 mb-1">Tipo</label>
                <p>{detalle.tipo || '—'}</p>
              </div>
              <div>
                <label className="block text-white/50 mb-1">Fecha</label>
                <p>{formatDate(detalle.fecha)}</p>
              </div>
              <div>
                <label className="block text-white/50 mb-1">Propietario</label>
                <p>{detalle.propietario_nombre || 'General'}</p>
              </div>
              <div>
                <label className="block text-white/50 mb-1">Estado</label>
                <p>{detalle.estado || 'Pendiente'}</p>
              </div>
            </div>

            {/* Formulario edición */}
            {editing && (
              <form onSubmit={handleEdit} className="space-y-4 border-t border-white/20 pt-4">
                <h4 className="text-white font-medium">Editar Ingreso</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    label="Concepto"
                    value={editData.concepto}
                    onChange={(e) => setEditData(d => ({ ...d, concepto: e.target.value }))}
                  />
                  <Input
                    label="Monto"
                    type="number"
                    step="0.01"
                    value={editData.monto}
                    onChange={(e) => setEditData(d => ({ ...d, monto: e.target.value }))}
                  />
                  <div className="md:col-span-2 flex flex-col">
                    <label className="block text-white/60 text-sm mb-1">Observaciones</label>
                    <textarea
                      value={editData.observaciones}
                      onChange={(e) => setEditData(d => ({ ...d, observaciones: e.target.value }))}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 min-h-[70px]"
                      placeholder="Observaciones"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="secondary" onClick={() => setEditing(false)} disabled={saving}>Cancelar</Button>
                  <Button type="submit" loading={saving}>Guardar</Button>
                </div>
              </form>
            )}

            <div className="flex justify-end gap-3 pt-2">
              {!editing && (
                <Button variant="secondary" icon={PencilLine} onClick={() => setEditing(true)}>Editar</Button>
              )}
              <Button variant="secondary" onClick={() => { setSelected(null); setDetalle(null); setEditing(false); }}>Cerrar</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default IngresosPage;