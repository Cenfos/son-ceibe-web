const albumTracks: Readonly<Partial<Record<string, string>>> = {
  "no-puzle-da-vida": "3Qkd8LMTvOngoiw3wsYKv2",
  "a-mina-terra-chama": "373XuCrosvh1libNbW9pss",
  "amores-cegos": "166SzJp2ZiJPsn7BcFhbDW",
  "as-duas-marias": "7846gamdBhDpNWbPPB9wOg",
  "desta-terra-foi-a-voz": "14l0HK4wBEdlpthxS6l2Sk",
  "a-esmorga-os-levou": "2oAjkHP26gpjg6azJvJ1ap",
  "a-saber-o-que-ven": "2gRhfJhry2KGLAj9DUXykK",
  "fios-de-amor": "59frYc4s46Bi832ptmMDHk",
  "amor-dun-neno": "53wcDlKcgcDQjaZUkV2DHz",
  "me-estan-a-fartar": "3EVHlXJegyngvLpkVHC883",
  "mais-ti-non-o-queres-ver": "0sT5vuOKLDNFmrV7Cw2FG1",
  "onde-o-ceo-bica-o-mar": "3iUBiELuURbec4PcV0xPyd",
  "a-catro-patas": "7eThfPFauNzRagBVaiPg4W",
  "aqui-que-non-quede-nada": "7DICnroUbBX7iF40Jn7ZsR",
  "amor-dun-dia": "2F1dHPPYKZz2YfJ7GL0sD6",
  "cousas-do-demo": "2tx21Hxosxcy6VQU3lkKj3",
  "cuncas-de-lume": "0biIvTk79fjGLSlwHH4AMR",
  "marcos-da-leira": "6HegEBo6EfYGmMpFEXkCko",
  "as-mulleres-da-terra": "5MWHXqxg9zeeva6iLPCXqY",
  "latexo-peregrino": "1om80NjrY9r8hUWsMRQawb",
  "tatuaxes-na-memoria": "30NHEVtWj6zfat9zrdyXBp",
  "sen-pedir-nada-por-nada": "5OexgzTMy1xmfCYG4JZwxs",
  "os-dous-do-bote": "4VYdezVtqCyt9h1rW9h4e7",
  "nos-teus-ollos": "35xab4M8QuftqX2qSErNe0",
  "o-home-da-terra-e-o-vento": "1WtSx4yCs4kvfjnD3lbxTL",
  "prefiro-perder-na-taberna": "1D0WwKAsKwGiIXL03qhOt5",
  "cando-ourense-ardia": "4Yl3IFUWjlcMgdW3Ie8M6y",
  "antes-pobre-que-calado": "3nE9PTBtcY5RaTgxGAhd0f",
  "cancioneiro-fake": "7nAWhxj4qywmGPk7Hogk6k",
  "foi-un-bico": "0UtamJJryc065eP61qpIyc",
  "din-que-hai-festa-din-que-hai-vino": "0DIvxnYQFuA7hL4MYUpzRa",
  "na-mesa-das-lembranzas": "0dk7SuPfXYI6q3c4JRUwav",
  "sakura-no-vento": "0ukDVJJJQfQHTTUIL3QhtD",
  "toda-a-terra-no-cantar": "61d1YjQ8TVOunG3Wutmg8I",
  "o-pobre-cinchador": "0wKH0rNqqSVIeVwofM4KCn",
}

const singleTracks: Readonly<Partial<Record<string, string>>> = {
  "chiscos-de-amor": "6zMrm3EFHkdlvUhKBN2gL8",
  "no-rio-da-vida": "0rtJXpJXUGsu0Yc3VgonF8",
  "desta-terra-foi-a-voz": "43slneWLH83qtpqzQ6s07M",
  "no-puzle-da-vida": "0bPVBn20lA4TRljfkb8Zom",
  "as-duas-marias": "2f2LomEzJpFCWgYc4dEfW2",
  "a-mina-terra-chama": "6JtlKRC4SNxRPCvOelvzga",
  "voa-ceibe-ti-gaivota": "4XZP0VNrRk2pRY6BS36Nde",
  "as-mulleres-da-terra": "3tb35awOVA507q4CSnbBoC",
}

export function spotifyTrackHref(id: string, preferSingle = false) {
  const album = Object.hasOwn(albumTracks, id) ? albumTracks[id] : undefined
  const single = Object.hasOwn(singleTracks, id) ? singleTracks[id] : undefined
  const track = preferSingle ? single ?? album : album ?? single
  return track ? "https://open.spotify.com/track/" + track : undefined
}
