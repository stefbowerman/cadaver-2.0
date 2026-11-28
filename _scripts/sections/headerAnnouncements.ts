import BaseSection from '@/sections/base'

export default class HeaderAnnouncementsSection extends BaseSection {
  static TYPE = 'header-announcements'

  constructor(container: HTMLElement) {
    super(container)

    console.log('HeaderAnnouncementsSection constructor')
  }
}
