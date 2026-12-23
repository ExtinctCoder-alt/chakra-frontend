import { StyledTypographyDark } from '../../../../styles/typography.module.css'
import { getParent } from '../ChakraComponents/utils'

export const getChildren = node => {
  let kids = []
  if (node.children) {
    kids = [...node.children]
  }
  if (blacklistChildren.includes(node.label)) {
    kids = []
  } else if (blacklistFirstChild.includes(node.label)) {
    kids.shift()
  }
  return kids
}

export const blacklistChildren = [
  'DescriptionCard',
  'ImageDescCard',
  'NumberedCard',
  'QuoteCard',
  'ContactCard',
  'CompleteInfoCard',
  'FacultyCard',
  'IconCard',
  'SpotlightCard',
  'StatsCard',
  'TextCard',
  'ImageCard',
  'ProfilePlaceholder',
  'ListItem',
  'BulletedListItem',
  'EventItem',
  'TitleBar',
  'PublicationListItem',
  'TitleBox',
  'MultiButton',
  'FluidImage'
]
export const blacklistFirstChild = ['NormalAccordion', 'Item', 'ImageAccordion']

export const getTitleText = props => {
  let label = props.label
  if (props.label === 'Tab') {
    label = props.innerText
  } else if (props.children) {
    if (props.children[0]) {
      if (props.children[0].label === 'TypographyText') {
        label = props.children[0].innerText
      } else if (
        props.children[0].label === 'TitleBar' ||
        props.children[0].label === 'Info'
      ) {
        label = props.children[0].children[0].innerText
      } else if (props.children[0].label === 'Image') {
        if (props.children[1]) {
          if (props.children[1].label === 'TypographyText') {
            label = props.children[1].innerText
          } else if (
            props.children[1].label === 'TitleBar' ||
            props.children[1].label === 'Info'
          ) {
            label = props.children[1].children[0].innerText
          }
        }
      }
    }
  }
  label = label === '' ? props.label : label
  if (label !== props.label) {
    label = `${label} (${props.label})`
  }
  // Trim the title if its too long
  if (label.length >= 40) {
    label = `${label.slice(0,32)}...`
  }
  return label
}

export const getTitle = props => (
  <StyledTypographyDark>{getTitleText(props)} </StyledTypographyDark>
)

export const getActiveKeyword = (parentNode, pageJson) => {
  const grandParentNode = getParent(parentNode.id, pageJson)
  const grandGrandParentNode = getParent(grandParentNode.id, pageJson)
  switch (parentNode.label) {
    case 'FirstContainer':
    case 'SecondContainer':
      switch (grandParentNode.label) {
        case 'HalfWidthContainer':
          return 'halfwidth'
        case 'SixtyFortyContainer':
          return 'sixtyforty'
        case 'FortySixtyContainer':
          return 'fortysixty'
        case 'EightyTwentyContainer':
          return 'eightytwenty'
        case 'TwentyEightyContainer':
          return 'twentyeighty'
        default:
          return null
      }
    case 'Content':
      switch (grandGrandParentNode.type) {
        case 'primary':
          return 'active_primary'
        case 'secondary':
          return 'active_secondary'
        default:
          return null
      }
    case 'Tab':
      return null
    default:
      return 'active'
  }
}
