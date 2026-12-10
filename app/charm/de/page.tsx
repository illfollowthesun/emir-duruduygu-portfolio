import { CharmLanding, charmMetadata } from "../charm-landing"
import { COPY } from "../copy"

export const metadata = charmMetadata(COPY.de)

export default function CharmPageDe() {
  return <CharmLanding c={COPY.de} />
}
