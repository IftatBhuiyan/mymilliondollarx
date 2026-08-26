export type VehicleView = 'open' | 'closed'

export type VehicleMaterialRole =
  | 'paint'
  | 'window-glass'
  | 'lamp-lens'
  | 'front-lamp'
  | 'rear-lamp'
  | 'rear-lamp-lens'
  | 'lamp-reflector'
  | 'cream-seat'
  | 'cream-headliner'
  | 'trim'
  | 'pillar'
  | 'tire'
  | 'wheel'
  | 'rotor'
  | 'caliper'
  | 'dark-fabric'
  | 'dash'
  | 'carpet'
  | 'default'

const aliases: Readonly<Record<string, string>> = {
  __Charcoal_: 'Charcoal',
  __Charcoal_1: 'Charcoal_1',
  __Color_A01_1: 'Color_A01_1',
  __Color_A01_3: 'Color_A01_3',
  __DarkRed_: 'DarkRed',
  __Snow_1: 'Snow_1',
  __Translucent_Glass_Gray_1: 'Translucent_Glass_Gray_1',
  __Translucent_Glass_Gray_3: 'Translucent_Glass_Gray_3',
  __Translucent_Glass_Gray_4: 'Translucent_Glass_Gray_4',
  __Translucent_Glass_Gray_5: 'Translucent_Glass_Gray_5',
  _0045_Goldenrod: '0045_Goldenrod',
  alcantara__spec_: 'alcantara__spec',
  alck6__spec_: 'alck6__spec',
  b_fabric__spec_: 'b_fabric__spec',
  d_carpet__spec_: 'd_carpet__spec',
  d_dash__spec_: 'd_dash__spec',
  d_fabric__spec_: 'd_fabric__spec',
  g_seat__spec_: 'g_seat__spec',
  leftflash__spec_: 'leftflash__spec',
  rightflash__spec_: 'rightflash__spec',
}

export function canonicalVehicleMaterialName(name: string) {
  return aliases[name] ?? name
}

function matches(name: string, ...candidates: string[]) {
  return candidates.includes(name)
}

export function vehicleMaterialRole(
  materialName: string,
  vehicleView: VehicleView,
): VehicleMaterialRole {
  const name = canonicalVehicleMaterialName(materialName)

  if (
    (vehicleView === 'open' && name === 'BODY1') ||
    (vehicleView === 'closed' && matches(name, 'Color_M00', 'Matte__FFFFFFFF_'))
  ) {
    return 'paint'
  }
  if (name === 'lob_steklo__spec') {
    return 'window-glass'
  }
  if (matches(name, 'Translucent_Glass_Gray_4', 'Translucent_Glass_Gray_5')) {
    return 'lamp-lens'
  }
  if (
    matches(
      name,
      'vehiclelights2',
      'vehiclelights3',
      'vehiclelights4',
      'Color_B06',
    )
  ) {
    return 'front-lamp'
  }
  if (
    matches(name, 'vehiclelights1', 'vehiclelights128') ||
    (vehicleView === 'open' && name === 'Color_A05') ||
    (vehicleView === 'closed' && name === 'Color_A05_1')
  ) {
    return 'rear-lamp'
  }
  if (
    matches(name, 'Translucent_Glass_Gray_1', 'Translucent_Glass_Gray_3') ||
    (vehicleView === 'open' && name === 'Color_A05_1') ||
    (vehicleView === 'closed' && name === 'Color_A05_2')
  ) {
    return 'rear-lamp-lens'
  }
  if (matches(name, 'rightflash__spec', 'leftflash__spec')) {
    return 'lamp-reflector'
  }
  if (
    matches(name, 'b_fabric__spec', 'g_seat__spec') ||
    (vehicleView === 'open' && name === 'WINDOW') ||
    (vehicleView === 'closed' && name === 'alck6__spec')
  ) {
    return 'cream-seat'
  }
  if (name === 'alcantara__spec') return 'cream-headliner'
  if (
    matches(
      name,
      'BODY_2',
      'Matte__FF070707',
      'Matte__FF090909',
      'Matte__FF0B0B0B_',
      'Matte__FF0B0B0B',
      'Matte__FF20201',
      'Matte__FF202020',
      'Matte__FF333333_',
      'Matte__FF333333',
      'Matte__FF000000',
      'Matte__FF000000_56',
      'Matte__FF66661',
    ) ||
    (vehicleView === 'open' &&
      matches(
        name,
        'Color_2',
        'aaa1',
        'Matte__FF7D7D7D_',
        'Matte__FF7D7D7D',
        'Matte__73000000_',
        'Matte__73000000',
        'Matte__FF66717D',
        'Matte__FF999999',
        'Color_003',
        'Color_008',
        'Color_008_1',
      ))
  ) {
    return 'trim'
  }
  if (
    matches(
      name,
      'Matte__FF666666_',
      'Matte__FF666666',
      'Matte__FF050505_',
      'Matte__FF050505',
    )
  ) {
    return 'pillar'
  }
  if (matches(name, 'Charcoal', 'material_3', 'material_44')) return 'tire'
  if (
    matches(
      name,
      'Color_A01',
      'Color_000',
      'Color_009',
      'b_rim__env_3_spe',
      'material_7',
    ) ||
    (vehicleView === 'closed' &&
      matches(name, 'Color_A01_1', 'Snow_1', 'Charcoal_1', 'Matte__FFFFFF1'))
  ) {
    return 'wheel'
  }
  if (vehicleView === 'closed' && name === 'DarkRed') return 'rotor'
  if (
    (vehicleView === 'closed' && name === 'Color_A01_3') ||
    (vehicleView === 'open' && name === '0045_Goldenrod')
  ) {
    return 'caliper'
  }
  if (name === 'd_fabric__spec') return 'dark-fabric'
  if (name === 'd_dash__spec') return 'dash'
  if (name === 'd_carpet__spec') return 'carpet'
  return 'default'
}
