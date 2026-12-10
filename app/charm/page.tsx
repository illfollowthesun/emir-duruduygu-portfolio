import { CharmLanding, charmMetadata } from "./charm-landing"
import { COPY } from "./copy"

export const metadata = charmMetadata(COPY.en)

export default function CharmPage() {
  return <CharmLanding c={COPY.en} />
}
