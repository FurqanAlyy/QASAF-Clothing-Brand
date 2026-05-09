'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import toast from 'react-hot-toast'
import { Plus, Edit2, Trash2, MapPin } from 'lucide-react'

export default function ProfilePage() {
  const { user, setUser, authFetch } = useAuthStore()
  const router = useRouter()

  const [profileForm, setProfileForm] = useState({ name: '', phone: '' })
  const [savingProfile, setSavingProfile] = useState(false)

  const [addresses, setAddresses] = useState([])
  const [addressModal, setAddressModal] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: false,
  })
  const [savingAddress, setSavingAddress] = useState(false)

  useEffect(() => {
    if (!user) return router.push('/login')
    setProfileForm({ name: user.name || '', phone: user.phone || '' })
    fetchAddresses()
  }, [user, router])

  const fetchAddresses = async () => {
    const res = await authFetch('/api/users/addresses')
    const data = await res.json()
    if (data.success) setAddresses(data.addresses)
  }

  const saveProfile = async () => {
    setSavingProfile(true)
    const res = await authFetch('/api/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileForm),
    })
    const data = await res.json()
    setSavingProfile(false)
    if (data.success) {
      setUser(data.user)
      toast.success('Profile updated')
    } else {
      toast.error(data.message || 'Failed to update')
    }
  }

  const openAddressModal = (address = null) => {
    if (address) {
      setEditingAddress(address._id)
      setAddressForm({ ...address })
    } else {
      setEditingAddress(null)
      setAddressForm({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false,
      })
    }
    setAddressModal(true)
  }

  const saveAddress = async () => {
    setSavingAddress(true)
    const url = editingAddress
      ? `/api/users/addresses/${editingAddress}`
      : '/api/users/addresses'
    const res = await authFetch(url, {
      method: editingAddress ? 'PUT' : 'POST',
      body: JSON.stringify(addressForm),
    })
    const data = await res.json()
    setSavingAddress(false)
    if (data.success) {
      setAddresses(data.addresses)
      setAddressModal(false)
      toast.success(editingAddress ? 'Address updated' : 'Address added')
    } else {
      toast.error(data.message || 'Failed to save')
    }
  }

  const deleteAddress = async (id) => {
    const res = await authFetch(`/api/users/addresses/${id}`, { method: 'DELETE' })
    const data = await res.json()
    if (data.success) {
      setAddresses(data.addresses)
      toast.success('Address deleted')
    }
  }

  if (!user) return null

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-8">
        My Profile
      </h1>

      {/* Profile */}
      <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-xl font-bold text-neutral-600 dark:text-neutral-400">
            {user.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-neutral-900 dark:text-white">{user.name}</p>
            <p className="text-sm text-neutral-500">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            value={profileForm.name}
            onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
          />
          <Input
            label="Phone Number"
            value={profileForm.phone}
            onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
            placeholder="03001234567"
          />
        </div>

        <Button
          onClick={saveProfile}
          loading={savingProfile}
          className="mt-4"
        >
          Save Changes
        </Button>
      </div>

      {/* Addresses */}
      <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-neutral-900 dark:text-white">
            Saved Addresses
          </h2>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => openAddressModal()}
          >
            <Plus size={14} /> Add Address
          </Button>
        </div>

        {addresses.length === 0 ? (
          <div className="text-center py-8 text-neutral-400">
            <MapPin size={32} className="mx-auto mb-3" />
            <p className="text-sm">No addresses saved yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className="flex items-start justify-between p-4 border border-neutral-100 dark:border-neutral-900 rounded-xl"
              >
                <div className="text-sm space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-neutral-900 dark:text-white">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="text-xs bg-neutral-100 dark:bg-neutral-900 px-2 py-0.5 rounded-full text-neutral-500">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-neutral-700 dark:text-neutral-300">{addr.fullName}</p>
                  <p className="text-neutral-500 dark:text-neutral-500">{addr.phone}</p>
                  <p className="text-neutral-500 dark:text-neutral-500">
                    {addr.street}, {addr.city}, {addr.state} {addr.postalCode}
                  </p>
                </div>
                <div className="flex gap-1 ml-4">
                  <button
                    onClick={() => openAddressModal(addr)}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => deleteAddress(addr._id)}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Address Modal */}
      <Modal
        isOpen={addressModal}
        onClose={() => setAddressModal(false)}
        title={editingAddress ? 'Edit Address' : 'Add Address'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Label"
              value={addressForm.label}
              onChange={(e) =>
                setAddressForm((f) => ({ ...f, label: e.target.value }))
              }
              placeholder="Home, Work, etc."
            />
            <Input
              label="Phone"
              value={addressForm.phone}
              onChange={(e) =>
                setAddressForm((f) => ({ ...f, phone: e.target.value }))
              }
            />
          </div>
          <Input
            label="Full Name"
            value={addressForm.fullName}
            onChange={(e) =>
              setAddressForm((f) => ({ ...f, fullName: e.target.value }))
            }
          />
          <Input
            label="Street Address"
            value={addressForm.street}
            onChange={(e) =>
              setAddressForm((f) => ({ ...f, street: e.target.value }))
            }
          />
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="City"
              value={addressForm.city}
              onChange={(e) =>
                setAddressForm((f) => ({ ...f, city: e.target.value }))
              }
            />
            <Input
              label="Province"
              value={addressForm.state}
              onChange={(e) =>
                setAddressForm((f) => ({ ...f, state: e.target.value }))
              }
            />
            <Input
              label="Postal Code"
              value={addressForm.postalCode}
              onChange={(e) =>
                setAddressForm((f) => ({ ...f, postalCode: e.target.value }))
              }
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={addressForm.isDefault}
              onChange={(e) =>
                setAddressForm((f) => ({ ...f, isDefault: e.target.checked }))
              }
              className="rounded"
            />
            Set as default address
          </label>
          <Button onClick={saveAddress} loading={savingAddress} className="w-full">
            {editingAddress ? 'Update Address' : 'Save Address'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
