import { describe, expect, it } from 'vitest'
import {
  canonicalVehicleMaterialName,
  vehicleMaterialRole,
  type VehicleView,
} from './vehicleMaterials'

describe('canonicalVehicleMaterialName', () => {
  it.each([
    ['__Charcoal_', 'Charcoal'],
    ['_0045_Goldenrod', '0045_Goldenrod'],
    ['__Snow_1', 'Snow_1'],
    ['Snow_1', 'Snow_1'],
    ['b_fabric__spec_', 'b_fabric__spec'],
    ['b_fabric__spec', 'b_fabric__spec'],
    ['Matte__FFFFFFFF_', 'Matte__FFFFFFFF_'],
  ])('normalizes legacy and native names: %s', (input, expected) => {
    expect(canonicalVehicleMaterialName(input)).toBe(expected)
  })
})

describe('vehicleMaterialRole', () => {
  const cases: Array<[string, VehicleView, string]> = [
    ['BODY1', 'open', 'paint'],
    ['Color_A05', 'open', 'rear-lamp'],
    ['Matte__FFFFFFFF_', 'closed', 'paint'],
    ['b_fabric__spec', 'closed', 'cream-seat'],
    ['g_seat__spec_', 'open', 'cream-seat'],
    ['alcantara__spec', 'closed', 'cream-headliner'],
    ['WINDOW', 'open', 'cream-seat'],
    ['alck6__spec', 'closed', 'cream-seat'],
    ['lob_steklo__spec', 'open', 'window-glass'],
    ['lob_steklo__spec', 'closed', 'window-glass'],
    ['__Translucent_Glass_Gray_4', 'open', 'lamp-lens'],
    ['__Translucent_Glass_Gray_3', 'open', 'rear-lamp-lens'],
    ['vehiclelights128', 'open', 'rear-lamp'],
    ['rightflash__spec', 'closed', 'lamp-reflector'],
    ['Matte__91330000', 'open', 'default'],
    ['Matte__FF660000', 'closed', 'default'],
    ['Color_A05_1', 'open', 'rear-lamp-lens'],
    ['Color_A05_1', 'closed', 'rear-lamp'],
    ['Color_A05_2', 'closed', 'rear-lamp-lens'],
    ['Color_B06', 'open', 'front-lamp'],
    ['material_44', 'closed', 'tire'],
    ['Charcoal', 'open', 'tire'],
    ['__Charcoal_', 'open', 'tire'],
    ['Snow_1', 'closed', 'wheel'],
    ['__Charcoal_1', 'closed', 'wheel'],
    ['material_7', 'open', 'wheel'],
    ['DarkRed', 'closed', 'rotor'],
    ['Color_A01_3', 'closed', 'caliper'],
    ['0045_Goldenrod', 'open', 'caliper'],
    ['_0045_Goldenrod', 'open', 'caliper'],
    ['d_carpet__spec', 'open', 'carpet'],
    ['Color_008_1', 'open', 'trim'],
  ]

  it.each(cases)('%s in %s is %s', (name, view, role) => {
    expect(vehicleMaterialRole(name, view)).toBe(role)
  })

  it('does not misclassify the closed wheel material as body paint', () => {
    expect(vehicleMaterialRole('Color_M08', 'closed')).toBe('default')
  })

  it('preserves the colliding legacy white-material names', () => {
    expect(canonicalVehicleMaterialName('Matte__FFFFFFFF_')).toBe(
      'Matte__FFFFFFFF_',
    )
    expect(canonicalVehicleMaterialName('Matte__FFFFFFFF')).toBe(
      'Matte__FFFFFFFF',
    )
    expect(vehicleMaterialRole('Matte__FFFFFFFF_', 'closed')).toBe('paint')
    expect(vehicleMaterialRole('Matte__FFFFFFFF', 'closed')).toBe('default')
  })
})
